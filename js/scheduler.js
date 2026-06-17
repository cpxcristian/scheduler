(function($) {
	$.extend($.fn, {
		target: 0,
		parameters: {
			date: new Date(),
			width: 1000,
			height: 600,
			rowsHeight: 20,
			rowsBorder: 4,
			columnsMinWidth: 120,
			appointments: {},
			appointmentModalFields: [],
			appointmentIcons: [],
			resources: {},
			resourcesLabels: [],
			view: 'day', // day, week
			cellsInHour: 4,
			startHour: 6,
			endHour: 23,
			dateFormat: 24,
			disableHover: false,
			hoursLabel: "Horario",
			noSplice: true,
			allowEditPrevious: false,
			allowDeletePrevious: false,
			handleSave: null,
			handleUpdate: null,
			handleDelete: null,
			days: {
				names: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
				namesAbbr: ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"],
				namesShort: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"]
			},
			months: {
				names: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre", ""],
				namesAbbr: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic", ""]
			},
			AM: ["AM", "am", "AM"],
			PM: ["PM", "pm", "PM"],
			cardTemplate: function (card, p) {
				const cssString = Object.entries(card.styles).map(([key, val]) => `${key}: ${val}`).join('; ')
				let content = `
					<div class="appointment appointment-${card.id} ${card.classes}" style="${cssString}">
						<input type="hidden" class="id" value="${card.id}" />
						<input type="hidden" class="start" value="${card.start}" />
						<input type="hidden" class="height" value="${card.height}" />
						<span class="appointment-subject">${card.subject}</span>
						<span class="appointment-description">${card.description}</span>
						<div class="appointment-icon-section">
							${p.appointmentIcons.map((icon) => `
								${card.columns[icon.name] ? `
									<div class="appointment-icon icon-${icon.name}"><img src="${icon.src}" /></div>
								` : ``}
							`).join('')}
						</div>
						<input type="hidden" class="x" value="${card.column}" />
						<input type="hidden" class="y" value="${card.row}" />
					</div>`;
				return content;
			}
		},
		// MARK: scheduler
		scheduler:function(params) {
			// Get parameters
			Object.keys(params).forEach((key) => {
				this.parameters[key] = params[key];
			});

			// Add label column
			this.parameters.resources.unshift({
				id: 0,
				name: "Horario"
			});

			switch(this.parameters.view) {
				case "day":
					this.getSkeleton();
					this.getHeader();
					this.getContent();
					this.renderAppointments();
					break;
				case "week":
					if(this.parameters.week == undefined) {
						this.parameters.week = {
							start: new Date(this.parameters.date.getTime() - (this.parameters.date.getDay() * 86400000)),
							end: new Date(this.parameters.date.getTime() + ((6 - this.parameters.date.getDay()) * 86400000)),
						};
					}

					this.setWeekViewSchedulerStructure();
					this.setWeekViewTableHeader();
					this.setWeekViewTableContent();
					this.setAppointments();
					break;
			}
			
		},
		// MARK: truncate
		truncate: (str, max) => str.length > max ? str.slice(0, max) + '...' : str,
		formatHour: (hour, dateFormat) => hour.toString().padStart(2, '0')+':00'+(dateFormat == 24 ? '' : ' '+ (hour > 12 ? 'PM' : 'AM')),
		fullDateToDateTime: (fullDate) => new Date(fullDate).toLocaleString('sv-SE').slice(0, 16),
		dateOnly: (date) => new Date(date.toLocaleString('sv-SE').substring(0, 10) + " 00:00:00"),
		addMinutes: (date, minutes) => new Date(date.getTime() + minutes * 60000),
		tileToMinutes: (tile, p) => (p.startHour * 60) + (tile * (60 / p.cellsInHour)),


		//#region MAIN SCHEDULER
		// MARK: getSkeleton
		getSkeleton: function() {
			var t = this;
			var p = this.parameters;
			var result = '';

			result += `
				<div id="toolbarScheduler" class="text-center">
					${p.date.getDate()} de ${p.months["names"][p.date.getMonth()]} de ${p.date.getFullYear()}
				</div>
				<div id="contentScheduler">
					<div class="tableHeader"></div>
					<div class="tableBody"></div>
				</div>
			`;

			this.html(result);
			this.loadSkeletonHandlers();
		},
		// MARK: getHeader
		getHeader: function() {
			const result = `
			<table class="table">
				<thead>
					<tr>
						<th class="rowHour">${this.parameters.hoursLabel}</th>
						${this.parameters.resources.map((resource) => {
							if(resource.id == 0) {
								return '';
							}

							let title = '';
							Object.keys(resource).forEach((key, index) => {
								title += resource[key] != "" ? this.parameters.resourcesLabels[index]+': '+resource[key]+'|' : '';
							});
							return '<th class="rowAppointments" title="'+title+'">'+this.truncate(resource.name, 10)+'</th>';
						}).join('')}
					</tr>
				</thead>
			</table>
			`;
			this.find(".tableHeader").html(result);

			// Convert title to fancy tooltip
			$(".tableHeader .rowAppointments").tooltip({
				content: function(callback) { 
						callback($(this).prop('title').replace(/\|/g, '<br />')); 
					}
			});
		},
		// MARK: getContent
		getContent: function() {
			var t = this;
			var p = this.parameters;
			var result = '';
			var countColumns = p.resources.length;

			schedulerWidth = $(this).width();

			var columnWidth = Math.floor((schedulerWidth - 100) / (countColumns - 1));
			columnWidth = (columnWidth < p.columnsMinWidth ? p.columnsMinWidth : columnWidth);

			var columnHeight = ((p.endHour + 1) - p.startHour) * (p.rowsHeight * p.cellsInHour);
			var tableWidth = (columnWidth * (countColumns - 1) + 100) - 20;

			result += '<table class="table">'+
					'<tbody>'+
						'<tr>';
			$.each(p.resources, function(index, value) {
				if(value.id == 0) {
					result += 	'<td class="rowHour">';
				}
				else {
					result += 	'<td class="rowAppointments">';
				}
				result += '<div class="column column-'+value.id+'" value="'+value.id+'">'+
								'<div class="column-cell column-cell-'+value.id+'" value="'+value.id+'">';
				var cellNumber = 0;
				for(i = p.startHour; i <= p.endHour; i++) {
					if(value.id == 0) {
						result += '<div class="rowHeader"><span>'+t.formatHour(i, p.dateFormat)+'</span></div>';
					}
					else {
						for(j = 1; j <= p.cellsInHour; j++) {
							cellNumber++;
							result += '<div class="cell cell-'+cellNumber+'" data-cell="'+value.id+'" value="'+cellNumber+'"></div>';
						}
					}
					
				}
				result += 	'</div>'+
							'<div class="column-appointments column-appointments-'+value.id+'" value="'+value.id+'">';
							'</div>'+
						'</div>'+
						'</td>';
			});
			result += 	'</tr>'+
					'</tbody>'+
				'</table>';
			this.addClass("scheduler scheduler-day");
			this.find(".tableBody").html(result);
			this.find(".tableHeader .table").css("width", tableWidth);
			this.find(".tableBody .table").css("width", tableWidth);
			this.find(".cell").css("height", p.rowsHeight);
			this.find(".rowHeader").css("height", p.rowsHeight*p.cellsInHour);
			this.find(".rowHour").css("width", 100);
			this.find(".rowAppointments").css("width", columnWidth);
			this.find(".rowAppointments .column").css({"height": columnHeight, "max-height": columnHeight});

			$(".tableBody").scroll(function(event) {
				$(".tableHeader").scrollLeft($(this).scrollLeft());
			});

			this.loadContentHandlers();
		},
		// MARK: renderAppointments
		renderAppointments: function() {
			var t = this;
			var p = this.parameters;
			const calculateCellIndex = (param, isStart = true) => ((param.getHours() - p.startHour) * p.cellsInHour) + (param.getMinutes() / (60 / p.cellsInHour)) + (isStart ? 1 : 0)

			// Get range cells for appointment.
			// If start is before current date, set start from first cell.
			// If end is after current date, set end to last cell of the day.
			const getRangeCells = (cDate, appointment) => {
				let startCellNumber = t.dateOnly(appointment.start).getTime() < cDate.getTime() ? 0 : calculateCellIndex(appointment.start, true);
				let endCellNumber = t.dateOnly(appointment.end).getTime() > cDate.getTime() ? (p.endHour * p.cellsInHour) : calculateCellIndex(appointment.end, false)

				return { startCellNumber, endCellNumber };
			}

			//var currentDate = this.parameters.date.getFullYear()+"-"+this.parameters.date.getMonth()+"-"+this.parameters.date.getDate();
			$.each(p.appointments, function(index, value) {
				if(p.date.getTime() == t.dateOnly(value.start).getTime() || p.date.getTime() == t.dateOnly(value.end).getTime() || p.view == "week") {
					let {startCellNumber, endCellNumber} = getRangeCells(p.date, value);
					let {startCell, appointmentHeight, addClass, appointmentTotalHeight} = { startCell: 0, appointmentHeight: 0, addClass: "", appointmentTotalHeight: 0 };
					if(endCellNumber > 0) {
						({startCell, appointmentHeight, addClass, appointmentTotalHeight} = t.calculateRange(value, startCellNumber, endCellNumber));
					}
					
					//MARK: Create appointment card
					if(startCell != 0) {
						if(startCell.val() != undefined) {
							var appointment = {
								id: value.id,
								subject: value.subject ? t.truncate(value.subject, 20) : value.id,
								description: value.description ? t.truncate(value.description, 20) : value.id,
								classes: addClass,
								appointmentType: value.appointmentType,
								column: startCell.parent().attr("value"),
								row: startCell.attr("value"),
								height: appointmentTotalHeight,
								start: p.view == "day" ? value.start : value.start.getHours(),
								end: p.view == "day" ? value.end : value.end.getHours(),
								columns: [],
								styles: {
									'position': "absolute",
									'top': $(startCell).position().top + "px",
									'left': $(startCell).position().left + "px",
									'width': $(startCell).width() + "px",
									'height': appointmentHeight + "px",
									'background-color': value.background
								}
							}
							if(p.view == "day" && value.appointmentType == 1) {
								appointment.columns = value
							}
							$(startCell).parent().parent().find(".column-appointments").append(p.cardTemplate(appointment, p));
						}
					}
				}
			});
			$(".appointment").css("min-height", p.rowsHeight);
			t.loadAppointmentHandlers();
		},
		// MARK: calculateRange
		calculateRange: function(value, startCellNumber, endCellNumber) {
			let t = this;
			let p = this.parameters;
			let startCell = $(".rowAppointments .column-cell-"+(parseFloat(value.start.getDay()) + 1)+" .cell-"+startCellNumber);
			let appointmentHeight = 80 - p.rowsBorder;
			let addClass = "";
			let appointmentTotalHeight = 0;

			if(p.view == "day") {
				/**
				*	Calcular el alto total que debería tener la reservación
				*/
				appointmentTotalHeight = (((value.end.getTime() - value.start.getTime()) / 60000) / (60 / p.cellsInHour)) * p.rowsHeight;

				addClass = "";
				if(value.end.getDate() > p.date.getDate()) {
					endCellNumber = (((p.endHour + 1) - p.startHour) * 4) + 1;
					let hour = value.end.getHours() + value.end.getMinutes();
					if(hour > 0) {
						addClass += "no-resize ";
					}
				}
				else if(t.dateOnly(value.start).getDate() < p.date.getDate() && p.view == "day") {
					startCellNumber = 1;
				}
				let maxCellNumber = ((p.endHour + 1) - p.startHour) * p.cellsInHour;
				if(endCellNumber > maxCellNumber) {
					endCellNumber = maxCellNumber;
				}
				appointmentHeight = ((endCellNumber - startCellNumber) + 1);
				appointmentHeight *= p.rowsHeight;
				if(endCellNumber % 4 == 0) {
					appointmentHeight -= p.rowsBorder;
				}

				let dateToday = new Date();
				let minutes = Math.round(dateToday.getMinutes() / (60 / p.cellsInHour)) * (60 / p.cellsInHour);
				let minDate = new Date(dateToday.getFullYear(), dateToday.getMonth(), dateToday.getDate(), dateToday.getHours(), minutes, 0);
				
				if(value.start.getTime() >= minDate.getTime() && value.appointmentType == 1) {
					addClass += "scheduler-appointment";
				}
				else if(value.start.getTime() < minDate.getTime() && value.appointmentType == 1) {
					addClass += "scheduler-previous-appointment";
				}
				else if(value.appointmentType == 2) {
					addClass += "scheduler-block";
				}
				startCell = $(".rowAppointments .column-cell-"+value.room+" .cell-"+startCellNumber);
			}

			return { startCell, appointmentHeight, addClass, appointmentTotalHeight };
		},
		//#endregion MAIN SCHEDULER

		//#region HANDLERS
		// MARK: loadSkeletonHandlers
		loadSkeletonHandlers: function() {
			const t = this;
			const p = this.parameters;

			this.find(".backControl").click(function() {
				p.date.setDate(p.date.getDate() - 1);
				t.trigger("dateChange", [p.view, t.fullDateToDateTime(p.date)]);
			});
			t.find(".calendarControl").click(function() {
				$(this).datepicker({
					dateFormat: "yy-mm-dd",
					defaultDate: p.date,
					onSelect: function(date) {
						$(this).removeClass("hasDatepicker");
						$(this).find(".ui-datepicker").remove();

						const d = date.split("-");
						const newDate = new Date(d[0], d[1]-1, d[2]);
						p.date = newDate;
						t.trigger("dateChange", [p.view, t.fullDateToDateTime(newDate)]);
					},
				});
			});
			this.find(".nextControl").click(function() {
				p.date.setDate(p.date.getDate() + 1);
				t.trigger("dateChange", [p.view, t.fullDateToDateTime(p.date)]);
			});
		},
		// MARK: loadContentHandlers
		loadContentHandlers: function () {
			var t = this;
			var p = this.parameters;
			var initialCell = 0;
			var isPressed = false;
			$(".tableBody .cell").mousedown(function(event) {
				$(".tableBody .cell").removeClass('cellFocused');
				$(".tableBody .cell").removeClass('cellSelected');
				$(this).addClass('cellSelected');
				initialCell = $(this);
				isPressed = true;
				$(".tableBody .table .newAppointment").remove();
				var content = '<div class="appointment newAppointment" style="position:absolute;'+
								'width:'+$(this).width()+'px;'+
								'height:'+$(this).height()+'px;'+
								'top:'+$(this).position().top+'px;'+
								'left:'+$(this).position().left+'px;">'+
									'<input type="hidden" class="x" value="'+initialCell.parent().attr("value")+'" />'+
									'<input type="hidden" class="y" value="'+initialCell.attr("value")+'" />'+
								'</div>';
				$(this).parent().parent().find(".column-appointments").append(content);


				$(".newAppointment").mouseup(function(event) {
					isPressed = false;
					if(p.view == "day")
					t.showAddAppointment();
				}).mousemove(function(event) {
					var appointmentHeight = $(this).height();
					var initialPosition = $(this).offset().top;
					//Pendiente)
					if(isPressed == true && (appointmentHeight + initialPosition) > event.clientY) {
						var newHeight = Math.ceil((event.pageY - initialPosition) / p.rowsHeight) * p.rowsHeight;
						if(($(this).find(".y").val() - 1 + (newHeight / p.rowsHeight)) % p.cellsInHour == 0) {
							newHeight = newHeight - p.rowsBorder;
						}
						$(".newAppointment").css("height", newHeight);
					}
				}).contextmenu(function() {
					return false;
				});
			}).hover(function(event) {
				if(isPressed) {
					if($(initialCell).attr("data-cell") == $(this).attr("data-cell")) {
						var initialNumber = $(initialCell).attr("class").split(/\s+/)[1].split("-");
						var finalNumber = $(this).attr("class").split(/\s+/)[1].split("-");
						var appointmentHeight = ((finalNumber[1] - initialNumber[1]) +1) * p.rowsHeight;
						if((appointmentHeight / p.rowsHeight) % 4 == 0) {
							appointmentHeight -= p.rowsBorder;
						}
						$(".newAppointment").css("height", appointmentHeight);
					}
				}
				else {
					$(".tableBody .cell").removeClass('cellFocused');
					if(!p.disableHover)
						$(this).addClass('cellFocused');
				}
			}).mouseup(function(event) {
				isPressed = false;
			}).contextmenu(function() {
				return false;
			}).mouseleave(function(event) {
				$(".tableBody .cell").removeClass('cellFocused');
			});
		},
		// MARK: loadAppointmentHandlers
		loadAppointmentHandlers: function() {
			var t = this;
			var p = this.parameters;

			if(p.view == "week") {
				$(".appointment").on("click", function() {
					var dayNumber = parseFloat($(this).parent().parent().attr("class").split(/\s+/)[1].split("-")[1]);
					var currentDay = parseFloat(p.date.getDay()) + 1;
					var dayDate = new Date();
					if(currentDay > dayNumber) {
						dayDate.setDate(p.date.getDate() - (currentDay - dayNumber));
					}
					else if(currentDay < dayNumber) {
						dayDate.setDate(p.date.getDate() + (dayNumber - currentDay));
					}
					else {
						dayDate = p.date;
					}
					var param = {
						start: t.fullDateToDateTime(new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(),$(this).find(".start").val(), 0)),
						end: t.fullDateToDateTime(new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(),$(this).find(".end").val(), 0)),
					}
					t.trigger("appointmentClick", [param]);
				});

				$('.column > div').contextmenu(function() {
						return false;
				});

				return true;
			}

			$(".scheduler-appointment, .scheduler-previous-appointment").dblclick(function(event) {
				t.showEditAppointment($(this));
			});
			$('.scheduler-block, .tableBody .rowHeader').contextmenu(function() {
					return false;
			});
			const addMenuOption = (name, callback) => {
				return {
					name: name,
					callback: function(key, opt){
						callback($(this));
					}
				}
			}
			const menuEditCallback = (card) => {
				console.log(card)
				t.showEditAppointment($(card))
			}
			const menuDeleteCallback = (card) => {
				t.showDeleteAppointment($(card))
			}
			$.contextMenu({
				selector: '.scheduler-appointment',
				items: {
					edit: addMenuOption('edit', menuEditCallback),
					delete: addMenuOption('delete', menuDeleteCallback)
				}
			});
			$.contextMenu({
				selector: '.scheduler-previous-appointment',
				items: {
					edit: addMenuOption('edit', menuEditCallback),
					delete: addMenuOption('delete', menuDeleteCallback)
				}
			});
			this.setCardDragDrop();
			this.setCardResizable();
		},
		//MARK: setCardDragDrop
		setCardDragDrop: function() {
			var iPosition;
			$(".scheduler-appointment").draggable({
				scroll: true,
				scrollSensitivity: 100,
				//containment: [t.position().left+102,331,t.width()+35,t.position().top + p.height],
				start: function(e, ui) {
					//Tomar el alto del appointment que se estableció en la reservación
					iPosition = {
						top: $(e.target).position().top,
						left: $(e.target).position().left,
					};
				},
				drag: function(e, ui) {
					/**
					*	si mi memoria no me falla, en esta sección estamos comparando si la posición final de la reservación
					*	es mayor a la ultima celda del calendario y limita el tamaño mostrado
					*/
					var currentEnd = parseFloat($(e.target).position().top) + parseFloat($(e.target).find(".height").val());
					var maxEnd = ((((p.endHour + 1) - p.startHour) * p.cellsInHour) * p.rowsHeight);
					var aHeight = 0;
					if(currentEnd > maxEnd) {
						aHeight = maxEnd - $(e.target).position().top;
					}
					else {
						aHeight = $(e.target).find(".height").val();
					}
					$(e.target).height(aHeight);
				}
			});
			$(".rowAppointments .column .cell").droppable({
				drop: function(e, ui) {
					/**
					*	getCellDroppedAppointment es una funcicón recursiva
					*	Le envio como parametro la celda objetivo dada por jquery ui y el objeto dropeado
					*	Si la posición de target y el elemento coincide devuelve el elemento, si no busca el anterior
					*	(Solo busca hacia atras)
					*/
					appointment = $(ui.draggable[0]);
					t.getCellDroppedAppointment($(e.target), appointment);
					
					//Validar que no se empalmen las reservaciones
					var allowedSplice = true;
					if(p.noSplice == true) {
						allowedSplice = t.validateNoSplice(t.target, appointment);
					}

					if(allowedSplice) {
						$(appointment).css("top", t.target.position().top);
						$(appointment).css("left", $(this).parent().position().left);
						$(t.target).parent().parent().find(".column-appointments").append(appointment);

						var lapse = t.getAppointmentLapse(appointment, "drop");
						var currentAppointment = {
							id: appointment.find(".id").val(),
							resource: appointment.parent().attr("value"),
							start: t.fullDateToDateTime(lapse.start),
							end: t.fullDateToDateTime(lapse.end),
							type: "moved",
						};
						var element =  {
							"appointment": $(appointment),
							"position": iPosition,
						}
						var position = $(".tableBody").scrollTop();
						t.trigger("editAppointment", [currentAppointment, element, position]);
					}
					else {
						$(appointment).css({
							"top": iPosition.top,
							"left": iPosition.left,
						});
					}
				}
			});
		},
		//MARK: setCardResizable
		setCardResizable: function() {
			let width = $(".scheduler-appointment").width();
			startHeight = 0;
			$(".scheduler-appointment").resizable({
				minWidth: width,
				maxWidth: width,
				minHeight: 20,
				animate: false,
				resize: function( event, ui ) {
					//console.log(ui.element.position().top);
					var newHeight = Math.round( ui.size.height / p.rowsHeight ) * p.rowsHeight;
					if(($(this).find(".y").val() - 1 + (newHeight / 20)) % p.cellsInHour == 0) {
						newHeight = newHeight - p.rowsBorder;
					}

					var maxEnd = ((((p.endHour + 1) - p.startHour) * p.cellsInHour) * p.rowsHeight);
					if(ui.element.position().top + newHeight > maxEnd) {
						newHeight = maxEnd - ui.element.position().top - p.rowsBorder;
					}
					ui.size.height = newHeight;
				},
				start: function( event, ui ) {
					p.disableHover = true;
					startHeight = ui.size.height;
				},
				stop: function( event, ui ) {
					p.disableHover = false;

					var lapse = t.getAppointmentLapse($(this), "resize");

					var x = (lapse.end.getTime() - lapse.start.getTime()) / 3600000;
					if(x > 12) {
						t.showAlert(i18n.modal.titleError, i18n.validateAppointmentTime);
						$(this).height(startHeight);
						return;
					}

					var currentAppointment = {
						id: $(this).find(".id").val(),
						resource: $(this).parent().attr("value"),
						start: t.fullDateToDateTime(lapse.start),
						end: t.fullDateToDateTime(lapse.end),
						type: "resized",
					};
					var element =  {
						"appointment": $(this),
						"height": startHeight,
					}
					var position = $(".tableBody").scrollTop();
					t.trigger("editAppointment", [currentAppointment, element, position]);
				}
			});
			$(".scheduler-appointment").each(function() {
				var resize = true;
				$.each($(this).attr("class").split(/\s+/), function(index, val) {
						if(val == "no-resize") {
							resize = false;
						}
				});

				if(resize == false) {
					$(this).resizable("disable");
				}
			});
		},
		//#endregion HANDLERS


		//#region APPOINTMENTS
		// MARK: showAddAppointment
		showAddAppointment: function() {
			var t = this;
			var p = this.parameters;

			/**
			 * Crear el contenido del formulario
			 */
			this.append(t.setModalStructure(1));
			$("#subject").focus();
			$("#resource").val($(".newAppointment .x").val());

			/**
			 * Establecer la fecha inicial y final de la reservación en el modal
			 */
			var lapse = t.getAppointmentLapse($(".newAppointment"), "new");
			t.setModalDates(lapse);

			/**
			 * Permitir al usuario que agregue opciones para campos
			 */
			t.trigger("appointmentDialogAdd");

			/**
			 * Convertir el formulario en un dialogo
			 */
			$(".dialog").dialog({
				title: window.i18n.modal.titleAdd,
				modal: true,
				resizable: false,
				width: 420,
				height: 430,
				buttons: [
					{
						type: "submit",
						text: window.i18n.save,
						click: function() {
							t.addValidateRules();
							var validate = $("#appointmentAdd").valid();
							if(validate == true) {
								var appointment = new FormData($('#appointmentAdd')[0]);
								p.handleSave(appointment);
								$(this).dialog("close");
							}
						}
					},
					{
						text: window.i18n.cancel,
						click: function() {
							$(this).dialog("close");
						}
					}
				],
				close: function(event, ui) {
					$(".tableBody .table .newAppointment").remove();//Remover la selección
					$(this).remove();//Remover el modal
				}
			});
		},
		// MARK: showEditAppointment
		showEditAppointment: function(card) {
			var t = this;
			var p = this.parameters;

			this.append(t.setModalStructure(2));
			$("#subject").focus();
			$("#resource").val(card.find(".x").val());

			var a = p.appointments.find((app) => app.id == $(card).find(".id").val());
			t.setModalDates({ start: a.start, end: a.end });
			Object.keys(a).map((key) => {
				if (!["start", "end"].includes(key)) {
					$("#appointmentEdit #" + key).val(a[key]);
				}
			});

			// trigger appointmentDialogEdit
			t.trigger("appointmentDialogEdit", [card.find(".id").val()]);

			$(".dialog").dialog({
				title: window.i18n.modal.titleEdit,
				modal: true,
				resizable: false,
				width: 420,
				height: 470,
				buttons: [
					{
						text: window.i18n.save,
						click: function() {
							t.addValidateRules();

							var validate = $("#appointmentEdit").valid();
							if(validate == true) {
								var appointment = new FormData($('#appointmentEdit')[0]);
								p.handleUpdate(appointment);
								$(this).dialog("close");
							}
						}
					},
					{
						text: window.i18n.cancel,
						click: function() {
							$(this).dialog("close");
						}
					}
				],
				close: function(event, ui) {
					$(this).remove();
				}
			});

			var disableEdit = false;
			$.each($(card).attr("class").split(/\s+/), function(index, val) {
				if(val == "scheduler-previous-appointment") {
					disableEdit = true;
				}
			});
			if(disableEdit) {
				$(".ui-dialog-buttonpane button:contains('Editar')").attr("disabled", true).addClass("ui-state-disabled");
			}
		},
		// MARK: showDeleteAppointment
		showDeleteAppointment: function(card) {
			var t = this;
			var p = this.parameters;
			var a = p.appointments.find((app) => app.id == $(card).find(".id").val());
			this.append(`
				<div class="dialog">
					<form id="appointmentDelete">
						<div class="div100">
							${window.i18n.deleteAppointmentQuestion.replace("%s", a.subject ?? a.id)}
						</div>
					</form>
				</div>
			`);

			$(".dialog").dialog({
				title: window.i18n.modal.titleDelete,
				modal: true,
				resizable: false,
				width: 400,
				height: 140,
				buttons: [
					{
						text: window.i18n.delete,
						click: function() {
							p.handleDelete(a);
							$(this).dialog("close");
						}
					},
					{
						text: window.i18n.cancel,
						click: function() {
							$(this).dialog("close");
						}
					}
				],
				close: function(event, ui) {
					$(this).remove();
				}
			});
		},
		// MARK: getCellDroppedAppointment
		getCellDroppedAppointment(target, appointment) {
			var t = this;
			var p = this.parameters;
			if(Math.floor(target.position().top / p.rowsHeight) == Math.floor(appointment.position().top / p.rowsHeight)) {
				t.target = target;
				return;
			}
			else {
				t.getCellDroppedAppointment(target.prev(), appointment);
			}
		},
		// MARK: validateNoSplice
		validateNoSplice(target, appointmnet) {
			var t = this;
			var p = this.parameters;
			var result = true;
			var allAppointments = $(t).find(".appointment");
			$.each(allAppointments, function(index, val) {
				if($(val).attr("class") == appointment.attr("class")) {
					 //allAppointments.splice(index, 1);
				}
				else {
					if(target.parent().parent().attr("class") == $(val).parent().parent().attr("class")) {
						var cTop = $(val).position().top;
						var cHeight = $(val).height();

						var aTop = Math.floor(appointment.position().top / p.rowsHeight) * p.rowsHeight;
						var aHeight = appointment.height();
						var cLast = Math.ceil((cTop + cHeight) / p.rowsHeight) * p.rowsHeight;
						var aLast = Math.ceil((aTop + aHeight) / p.rowsHeight) * p.rowsHeight;
						if((cLast <= aTop && cLast < aLast) || (aLast <= cTop && aLast < cLast)) {
							result = true;
						}
						else {
							result = false;
							return false;
						}
					}
					
				}
			});

			return result;
		},
		// MARK: getAppointmentLapse
		getAppointmentLapse(appointment, option) {
			let cardStart = $(appointment).position().top;
			let cardHeight = option == "drop" ? $(appointment).find(".height").val() : $(appointment).height();
			let start = new Date($(appointment).find(".start").val());
			let end = null;

			if (option != "resize") {
				let startTile = Math.ceil(cardStart / this.parameters.rowsHeight);
				let heightTile = Math.ceil(cardHeight / this.parameters.rowsHeight);
				start = this.addMinutes(this.parameters.date, this.tileToMinutes(startTile - 1, this.parameters));
				end = this.addMinutes(this.parameters.date, this.tileToMinutes(startTile - 1 + heightTile, this.parameters));
			}

			return { start, end };
		},
		// MARK: addValidateRules
		addValidateRules:function() {
			$.validator.setDefaults({
				submitHandler: function() {
					alert("submitted!");
				},
				showErrors: function(map, list) {
					// there's probably a way to simplify this
					var focussed = document.activeElement;
					if (focussed && $(focussed).is("input, textarea")) {
						$(this.currentForm).tooltip("close", {
							currentTarget: focussed
						}, true)
					}
					this.currentElements.removeAttr("title").removeClass("ui-state-highlight");
					$.each(list, function(index, error) {
						$(error.element).attr("title", error.message).addClass("ui-state-highlight");
					});
					if (focussed && $(focussed).is("input, textarea")) {
						$(this.currentForm).tooltip("open", {
							target: focussed
						});
					}
				}
			});
			$("#appointmentAdd, #appointmentEdit").tooltip({
				show: false,
				hide: false
			});
			jQuery.validator.addMethod("validateAppointmentTime", function(value, element) {
				var result = true;
				const start = new Date($("#start").val().substring(0, 16));
				const end = new Date($("#end").val().substring(0, 16));
				const appointmentTime = (end.getTime() - start.getTime()) / 3600000;
				if(appointmentTime > 12) {
					result = false;
				}
				return result;
			}, "El tamaño de la reservación debe ser menor a 12 horas");
			$("#appointmentAdd, #appointmentEdit").validate({
				ignore: "#id",
				rules: this.parameters.appointmentModalFields.reduce((acc, field) => {
					let rule = {};
					rule.id = field.id;
					if(field.required) {
						rule.required = true;
					}
					if(field.id == "end") {
						rule.validateAppointmentTime = true;
					}
					return rule;
				}, {}),
				messages: this.parameters.appointmentModalFields.reduce((acc, field) => {
					acc[field.id] = {
						required: `${field.required ? i18n.required.replace("%s", i18n.fields[field.id]) : ""}`,
						validateAppointmentTime: `${field.id == "end" ? i18n.validateAppointmentTime : ""}`,
					};
					return acc;
				}, {}),
			});
			return;
		},
		//#endregion APPOINTMENTS

		//#region MODALS
		fieldSelect(id, elements) {
			return `<select name="${id}" id="${id}" class="form-control" >
				${elements.map((element) => `<option value="${element.id}">${element.name}</option>`).join('')}
			</select>`;
		},
		fieldInput(id, type, required) {
			return `<input type="${type}" name="${id}" id="${id}" class="form-control" ${required ? 'required' : ''} />`;
		},
		fieldTextArea(id, required) {
			return `<textarea name="${id}" id="${id}" class="form-control" ${required ? 'required' : ''}></textarea>`;
		},
		// MARK: setModalStructure
		setModalStructure(param) {
			return `
				<div class="dialog">
					<form id="${param == 1 ? 'appointmentAdd' : 'appointmentEdit'}">
						${param == 2 ? `<input type="hidden" name="id" id="id" value="" />` : ''}
						${this.parameters.appointmentModalFields.map((field) => `
							<div class="div100">
								<div class="div30">
									${i18n.fields[field.id]} ${(field.required ? '*' : '')}
								</div>
								<div class="div70">
									${field.type == 'select' ? this.fieldSelect(field.id, this.parameters[field.elements]) : ''}
									${['text', 'checkbox', 'password', 'radio'].includes(field.type) ? 
										this.fieldInput(field.id, field.type, field.required) : ''}
									${field.type == 'textarea' ? 
										this.fieldTextArea(field.id, field.required) : ''}
								</div>
							</div>`).join('')}
					</form>
				</div>
			`;
		},
		// MARK: showAlert
		showAlert(title, message) {
				var content = '';
				content += '<div class="dialog">'+
						'<form id="appointmentDelete">'+
								'<div class="div100">'+message+'</div>'+
						'</form>'+
				'</div>';

				$("#scheduler").append(content);
				$(".dialog").dialog({
						title: title,
						modal: true,
						resizable: false,
						width: 400,
						height: 160,
						buttons: [
								{
										text: "Aceptar",
										click: function() {
												$(this).dialog("close");
										}
								}
						],
						close: function(event, ui) {
								$(this).remove();
						}
				});
		},
		// MARK: addDatePicker
		addDatePicker(id, date, minDate = false, onSelect = null) {
			$(id).datetimepicker({
				stepMinute: 60 / this.parameters.cellsInHour,
				dateFormat: "yy-mm-dd",
				timeFormat: "HH:mm",
				minDateTime: minDate,
				defaultValue: this.fullDateToDateTime(date),
				currentText: this.fullDateToDateTime(date),
				hour: date.getHours(),
				minute: date.getMinutes(),
				second: 0,
				onSelect: onSelect || function() {}
			});
			$(id).val(this.fullDateToDateTime(date));
		},
		// MARK: setModalDates
		setModalDates(lapse) {
			const t = this;
			const p = this.parameters;
			
			t.addDatePicker("#start", lapse.start, t.addMinutes(p.date, p.startHour * 60), function (dateText) {
				const start = new Date(dateText.substring(0, 16));
				const end = new Date(start);
				end.setHours(start.getHours() + 1);
				$("#end").datetimepicker("destroy");
				t.addDatePicker("#end", start, end);
			});
			t.addDatePicker("#end", lapse.end, lapse.start);
		},
		//#endregion MODALS
	});
})(jQuery);