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
			resources: {},
			view: 'day',
			cellsInHour: 4,
			startHour: 1,
			endHour: 23,
			dateFormat: 24,
			disableHover: false,
			hoursLabel: "Horario",
			noSplice: true,
			allowEditPrevious: false,
			allowDeletePrevious: false,
			days: {
	            names: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
	            namesAbbr: ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"],
	            namesShort: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"]
	        },months: {
	            names: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre", ""],
	            namesAbbr: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic", ""]
	        },
	        AM: ["AM", "am", "AM"],
	        PM: ["PM", "pm", "PM"],
		},
		scheduler:function(param) {
			if(param.date != undefined) {
				this.parameters.date = param.date;
			}
			this.parameters.appointments = param.appointments;
			this.parameters.width = (param.width != undefined ? param.width : this.parameters.width);
			this.parameters.height = (param.height != undefined ? param.height : this.parameters.height);
			this.parameters.rowsHeight = (param.rowsHeight != undefined ? param.rowsHeight : this.parameters.rowsHeight);
			this.parameters.columnsMinWidth = (param.columnsMinWidth != undefined ? param.columnsMinWidth : this.parameters.columnsMinWidth);
			this.parameters.view = (param.view != undefined ? param.view : this.parameters.view);
			this.parameters.cellsInHour = (param.cellsInHour != undefined ? param.cellsInHour : this.parameters.cellsInHour);
			this.parameters.startHour = (param.startHour != undefined ? param.startHour : this.parameters.startHour);
			this.parameters.endHour = (param.endHour != undefined ? param.endHour : this.parameters.endHour);
			this.parameters.dateFormat = (param.dateFormat != undefined ? param.dateFormat : this.parameters.dateFormat);
			this.parameters.hoursLabel = (param.hoursLabel != undefined ? param.hoursLabel : this.parameters.hoursLabel);
			this.parameters.week = (param.week != undefined ? param.week : this.parameters.week);
			if(param.resources != undefined) {
				param.resources.unshift({
					id: 0,
					name: "Horario"
				});

				this.parameters.resources = param.resources;
			}
			switch(this.parameters.view) {
				case "day":
					this.setDayViewSchedulerStructure();
					this.setDayViewTableHeader();
					this.setDayViewTableContent();
					this.setAppointments();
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
		setDayViewSchedulerStructure: function() {
			var t = this;
			var p = this.parameters;
			var result = '';

			result += '<div id="toolbarScheduler" class="col-xs-12">'+
						'<div id="toolbarControls" class="col-xs-3">'+
							'<div class="row">'+
								'<div class="backControl col-xs-3"><i class="fa fa-chevron-left" aria-hidden="true"></i></div>'+
								'<div class="calendarControl col-xs-3"><i class="fa fa-calendar" aria-hidden="true"></i></div>'+
								'<div class="nextControl col-xs-3"><i class="fa fa-chevron-right" aria-hidden="true"></i></div>'+
							'</div>'+
						'</div>'+
						'<div id="toolbarDetails" class="col-xs-9">'+
							this.parameters.date.getDate()+" de "+this.parameters.months["names"][this.parameters.date.getMonth()]+" de "+this.parameters.date.getFullYear()+
						'</div>'+
					'</div>'+
					'<div id="contentScheduler" class="col-xs-12">'+
						'<div class="tableHeader"></div>'+
						'<div class="tableBody"></div>'+
					'</div>';

			this.html(result);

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

						var d = date.split("-");
						var newDate = new Date(d[0], d[1]-1, d[2]);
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
		setDayViewTableHeader: function() {
			var result = '';

			result += '<table class="table">'+
					'<thead>'+
						'<tr>';
			$.each(this.parameters.resources, function(index, value) {
				if(value.id == 0) {
					result += 	'<th class="rowHour">'+value.name+'</th>';
				}
				else {
					var title = '';

					var description = (value.name != "" ? value.name.substring(0, 10)+(value.name.length > 10 ? "..." : "") : "");

					title += value.name != "" ? 'Nombre: '+value.name+'|' : '';
					title += value.tipo != "" ? 'Tipo: '+value.tipo+'|' : '';
					title += value.capacidad != "" ? 'Capacidad: '+value.capacidad+'|' : '';
					title += value.comentarios != "" ? 'Comentarios: '+value.comentarios+'|' : '';
					result += 	'<th class="rowAppointments" title="'+title+'">'+description+'</th>';
				}
			});
			result += 	'</tr>'+
					'</thead>'+
				'</table>';

			this.find(".tableHeader").html(result);
			$(".tableHeader .rowAppointments").tooltip({
				content: function(callback) { 
			    	callback($(this).prop('title').replace(/\|/g, '<br />')); 
			  	}
			});
		},
		setDayViewTableContent: function() {
			var t = this;
			var p = this.parameters;
			var result = '';
			var resourceHeaders = p.resources;

			/**
			 * 
			 */
			var countColumns = 0;
			$.each(p.resources, function(index, value) {
				countColumns++;
			});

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
						result += '<div class="rowHeader"><span>'+t.hourFormat(i)+'</span></div>';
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
		setCellSelectionFunctionallity: function(){

		},
		setWeekViewSchedulerStructure: function() {
			var t = this;
			var p = this.parameters;
			var result = '';

			result += '<div id="toolbarScheduler" class="div100">'+
						'<div id="toolbarControls" class="div20">'+
							'<div class="row">'+
								'<div class="backControl div20"><i class="fa fa-chevron-left" aria-hidden="true"></i></div>'+
								'<div class="calendarControl div20"><i class="fa fa-calendar" aria-hidden="true"></i></div>'+
								'<div class="nextControl div20"><i class="fa fa-chevron-right" aria-hidden="true"></i></div>'+
							'</div>'+
						'</div>'+
						'<div id="toolbarDetails" class="div80">'+
							p.week.start.getDate()+" de "+p.months["names"][p.week.start.getMonth()]+" de "+p.week.start.getFullYear()+" - "+
							p.week.end.getDate()+" de "+p.months["names"][p.week.end.getMonth()]+" de "+p.week.end.getFullYear()+
						'</div>'+
					'</div>'+
					'<div id="contentScheduler" class="div100">'+
						'<div class="tableHeader"></div>'+
						'<div class="tableBody"></div>'+
					'</div>';

			this.html(result);

			this.find(".backControl").click(function() {
				p.week = {
					start: new Date(p.week.start.getTime() - (86400000 * 7)),
					end: new Date(p.week.end.getTime() - (86400000 * 7)),
				}
				var date = {
					start: t.fullDateToDateTime(p.week.start), 
					end: t.fullDateToDateTime(p.week.end),
				}
				t.trigger("dateChange", [p.view, date]);
			});
			t.find(".calendarControl").click(function() {
				$(this).datepicker({
					dateFormat: "yy-mm-dd",
					defaultDate: p.date,
					onSelect: function(date) {
			            $(this).removeClass("hasDatepicker");
			            $(this).find(".ui-datepicker").remove();

						var d = date.split("-");
						var newDate = new Date(d[0], d[1]-1, d[2]);
						p.week = {
	                        start: new Date(newDate.getTime() - (newDate.getDay() * 86400000)),
	                        end: new Date(newDate.getTime() + ((6 - newDate.getDay()) * 86400000)),
	                    }
			            var date = {
							start: t.fullDateToDateTime(p.week.start), 
							end: t.fullDateToDateTime(p.week.end),
						}
			            t.trigger("dateChange", [p.view, date]);
			        },
				});
			});
			this.find(".nextControl").click(function() {
				p.week = {
					start: new Date(p.week.start.getTime() + (86400000 * 7)),
					end: new Date(p.week.end.getTime() + (86400000 * 7)),
				}
				var date = {
					start: t.fullDateToDateTime(p.week.start), 
					end: t.fullDateToDateTime(p.week.end),
				}
				t.trigger("dateChange", [p.view, date]);
			});
		},
		setWeekViewTableHeader: function() {
			var result = '';
			var p = this.parameters;
			var d = p.days.names;
			d.unshift("Horario");

			result += '<table class="table">'+
					'<thead>'+
						'<tr>';
			$.each(d, function(index, value) {
				result += 	'<th class="'+(value.id == 0 ? 'rowHour' : 'rowAppointments')+'">'+value+'</th>';
			});
			result += 	'</tr>'+
					'</thead>'+
				'</table>';
			this.find(".tableHeader").html(result);
			d.splice(0,1);
		},
		setWeekViewTableContent: function() {
			var t = this;
			var p = this.parameters;
			var result = '';

			var d = p.days.names;
			d.unshift("Horario");


			var schedulerWidth = this.width();

			var columnWidth = Math.floor(schedulerWidth / 8) - 20;
			columnWidth = (columnWidth < p.columnsMinWidth ? p.columnsMinWidth : columnWidth);
			var tableWidth = schedulerWidth - 20;

			result += '<table class="table">'+
					'<tbody>'+
						'<tr>';
			$.each(d, function(index, value) {
				if(index == 0) {
					result += 	'<td class="rowHour">';
				}
				else {
					result += 	'<td class="rowAppointments">';
				}
				result += 		'<div class="column column-'+index+'" value="'+index+'">'+
									'<div class="column-cell column-cell-'+index+'" value="'+index+'">';
				var cellNumber = 0;
				for(i = p.startHour; i <= p.endHour; i++) {
					if(index == 0) {
						result += '<div class="rowHeader"><span>'+t.hourFormat(i)+'</span></div>';
					}
					else {
						for(j = 1; j <= p.cellsInHour; j++) {
							cellNumber++;
							result += '<div class="cell cell-'+cellNumber+'" data-cell="'+index+'" value="'+cellNumber+'"></div>';
						}
					}
					
				}
				result += 			'</div>'+
									'<div class="column-appointments column-appointments-'+value.id+'" value="'+value.id+'">'+
									'</div>'+
								'</div>'+
							'</td>';
			});
			result += 	'</tr>'+
					'</tbody>'+
				'</table>';
			this.addClass("scheduler scheduler-week");
			this.find(".tableBody").html(result);
			this.find(".tableHeader .table").css("width", tableWidth);
			this.find(".tableBody .table").css("width", tableWidth);
			this.find(".cell").css("height", p.rowsHeight);
			this.find(".rowHeader").css("height", p.rowsHeight*p.cellsInHour);
			this.find(".rowHour").css("width", 100);
			this.find(".rowAppointments").css("width", columnWidth);

			$(".tableBody").scroll(function(event) {
				$(".tableHeader").scrollLeft($(this).scrollLeft());
			});
			d.splice(0,1);
		},
		setAppointments: function() {
			var t = this;
			var p = this.parameters;
			//var currentDate = this.parameters.date.getFullYear()+"-"+this.parameters.date.getMonth()+"-"+this.parameters.date.getDate();
			$.each(p.appointments, function(index, value) {
				var appointmentStartDate = new Date(value.start.getFullYear(), value.start.getMonth(), value.start.getDate());
				var appointmentEndDate = new Date(value.end.getFullYear(), value.end.getMonth(), value.end.getDate());
				if(p.date.getTime() == appointmentStartDate.getTime() || p.date.getTime() == appointmentEndDate.getTime() || p.view == "week") {

					var startCellNumber = 0;
					var endCellNumber = 0;
					var startCell = 0;
					//Si la reservación inicia hoy y termina mañana
					if(p.date.getTime() == appointmentStartDate.getTime() && appointmentEndDate.getTime() > p.date.getTime()) {
						startCellNumber = ((value.start.getHours() - p.startHour) * p.cellsInHour) + 1;
						startCellNumber += (value.start.getMinutes() / 15);
						endCellNumber = ((p.endHour + 1) - p.startHour) * p.cellsInHour;
					}
					//Si la reservación empieza ayer y termina hoy
					else if(p.date.getTime() > appointmentStartDate.getTime() && appointmentEndDate.getTime() == p.date.getTime()) {
						startCellNumber = 0;
						endCellNumber = ((value.end.getHours() - p.startHour) * p.cellsInHour);
						endCellNumber += (value.end.getMinutes() / 15);
					}
					else {
						startCellNumber = ((value.start.getHours() - p.startHour) * p.cellsInHour) + 1;
						startCellNumber += (value.start.getMinutes() / 15);
						endCellNumber = ((value.end.getHours() - p.startHour) * p.cellsInHour);
						endCellNumber += (value.end.getMinutes() / 15);
					}

					if(endCellNumber > 0) {
						if(p.view == "day") {
							/**
							*	Calcular el alto total que debería tener la reservación
							*/
							var cStart = new Date(value.start.getFullYear(), value.start.getMonth(), value.start.getDate(), value.start.getHours(), value.start.getMinutes());
							var cEnd = new Date(value.end.getFullYear(), value.end.getMonth(), value.end.getDate(), value.end.getHours(), value.end.getMinutes());
							var appointmentTotalHeight = (((cEnd.getTime() - cStart.getTime()) / 60000) / (60 / p.cellsInHour)) * p.rowsHeight;

							var addClass = "";
							if(value.end.getDate() > p.date.getDate()) {
								endCellNumber = (((p.endHour + 1) - p.startHour) * 4) + 1;
								var hour = value.end.getHours() + value.end.getMinutes();
								if(hour > 0) {
									addClass += "no-resize ";
								}
							}
							else if(appointmentStartDate.getDate() < p.date.getDate() && p.view == "day") {
								startCellNumber = 1;
							}
							var maxCellNumber = ((p.endHour + 1) - p.startHour) * p.cellsInHour;
							if(endCellNumber > maxCellNumber) {
								endCellNumber = maxCellNumber;
							}
							var appointmentHeight = ((endCellNumber - startCellNumber) + 1);
							appointmentHeight *= p.rowsHeight;
							if(endCellNumber % 4 == 0) {
								appointmentHeight -= p.rowsBorder;
							}

							var dateToday = new Date();
							var minutes = Math.round(dateToday.getMinutes() / (60 / p.cellsInHour)) * (60 / p.cellsInHour);
							var minDate = new Date(dateToday.getFullYear(), dateToday.getMonth(), dateToday.getDate(), dateToday.getHours(), minutes, 0);
							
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
						else {
							startCell = $(".rowAppointments .column-cell-"+(parseFloat(value.start.getDay()) + 1)+" .cell-"+startCellNumber);
							var appointmentHeight = 80 - p.rowsBorder;
						}
					}
					
					//Crear la reservación
					if(startCell != 0) {
						if(startCell.val() != undefined) {
							var appointment = {
								id: value.id,
								classes: addClass,
								size: {
									width: $(startCell).width(),
									height: appointmentHeight,
								},
								position: {
									top: $(startCell).position().top,
									left: $(startCell).position().left
								},
								background: value.background,
								appointmentType: value.appointmentType,
								column: startCell.parent().attr("value"),
								row: startCell.attr("value"),
							}
							if(p.view == "day" && value.appointmentType == 1) {
								appointment.description = value.description;
								appointment.subject = value.subject;
								appointment.coffee = value.coffee;
								appointment.paqueteria = value.paqueteria;
								appointment.height = appointmentTotalHeight;
								appointment.start = value.start;
							}
							else if(p.view == "week") {
								appointment.start = value.start;
								appointment.end = value.end;
							}
							var content = t.getAppointmentContent(appointment);
							
							$(startCell).parent().parent().find(".column-appointments").append(content);
						}
					}
				}
			});

			if(p.view == "day") {
				$(".scheduler-appointment, .scheduler-previous-appointment").dblclick(function(event) {
					t.showEditAppointment($(this));
				});
			}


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
			}
			$(".appointment").css("min-height", p.rowsHeight);
			t.setAppointmentProperties();
		},
		getAppointmentContent: function(appointment) {
			var p = this.parameters;
			var content = '<div class="appointment appointment-'+appointment.id+' '+appointment.classes+'" style="position:absolute;'+
							'width:'+appointment.size.width+'px;'+
							'height:'+appointment.size.height+'px;'+
							'top:'+appointment.position.top+'px;'+
							'left:'+appointment.position.left+'px;'+
							'background-color:'+appointment.background+';">';

			if(p.view == "day" && appointment.appointmentType == 1) {
				var description = (appointment.description != "" ? appointment.description.substring(0, 20)+(appointment.description.length > 20 ? "..." : "") : "");
				content += 		'<input type="hidden" class="id" value="'+appointment.id+'" />'+
								'<input type="hidden" class="start" value="'+appointment.start+'" />'+
								'<input type="hidden" class="height" value="'+appointment.height+'" />'+
								'<span class="appointment-subject">'+appointment.subject+'</span>'+
								'<span class="appointment-description">'+description+'</span>';
				if(appointment.size.height >= 45) {
					content += 	'<div class="appointment-icon-section">';
					if(appointment.coffee == true) {
						content += 		'<div class="appointment-icon icon-coffee"><img src="img/iconos/cafe.png" /></div>';
					}
					if(appointment.paqueteria == true) {
						content += 		'<div class="appointment-icon icon-package"><img src="img/iconos/paqueteria.png" /></div>';
					}
					content += 	'</div>';
				}			
			}
			else if(p.view == "week") {
				content += 		'<input type="hidden" class="start" value="'+appointment.start.getHours()+'" />'+
								'<input type="hidden" class="end" value="'+appointment.end.getHours()+'" />';
			}

			content += 			'<input type="hidden" class="x" value="'+appointment.column+'" />'+
								'<input type="hidden" class="y" value="'+appointment.row+'" />'+
							'</div>';
			return content;
		},
		setAppointmentProperties: function() {
			var t = this;
			var p = this.parameters;
			var width = $(".scheduler-appointment").width();
			/**
			 * Agregar menu contextual a las reservaciones
			 */
			
			if(p.view == "day") {
				//Deshabilito la opción de menú contextual los elementos que no sean las reservaciones aceptables
				$('.scheduler-block, .tableBody .rowHeader').contextmenu(function() {
				    return false;
				});
				$.contextMenu({
				    selector: '.scheduler-appointment',
				    items: {
				        edit: {
				            name: "Editar",
				            callback: function(key, opt){
				                t.showEditAppointment($(this));
				            }
				        },
				        delete: {
				            name: "Eliminar",
				            callback: function(key, opt){
				                var id = $(this).find(".id").val();
				                t.showDeleteAppointment(id);
				            }
				        }
				    }
				});
				$.contextMenu({
				    selector: '.scheduler-previous-appointment',
				    items: {
				        edit: {
				            name: "Editar",
				            callback: function(key, opt){
				                t.showEditAppointment($(this));
				            }
				        }
				    }
				});
				/**
				 * Hacer las reservaciones movibles entre las celdas
				 */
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

				/**
				 * Agregar la opción resize para solo ajustar el lapso de la reservación
				 */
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
							t.showAlert("Error", "La reservación no puede abarcar mas de 12 horas");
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
				})
			}
			else {
				$('.column > div').contextmenu(function() {
				    return false;
				});
			}
			
		},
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
		getAppointmentLapse(appointment, option) {
			var result = new Array();
			var t = this;
			var p = this.parameters;

			var startDate = new Date();
			var aStart = $(appointment).position().top; //Posición de la reservación
			var aHeight = 0;
			if(option == "drop") {
				aHeight = $(appointment).find(".height").val();
			}
			else {
				aHeight = $(appointment).height();
			}

			if(option == "resize") {
				startDate = new Date($(appointment).find(".start").val());
			}
			else {
				//aHeight = $(appointment).find(".height").val();
				var c = aStart / p.rowsHeight; //Cantidad de celdas
				var startHour = Math.floor(c / p.cellsInHour) + p.startHour; //Hora inicial de la reservación
				var startMinutes = (c % p.cellsInHour) * (60 / p.cellsInHour); //Minutos de la reservación
				//Convertir a fecha el calculo de hora y minutos
				startDate = new Date(p.date.getFullYear(), p.date.getMonth(), p.date.getDate(), startHour, startMinutes);
			}
			

			/*var maxPosition = ((p.endHour + 1) - p.startHour) * (p.rowsHeight * p.cellsInHour);
			var aEndPosition = parseFloat(aStart) + parseFloat(aHeight);*/
			var aMinutes = (Math.ceil(aHeight / p.rowsHeight) * (60 / p.cellsInHour)) * 60000;
			var endDate = 0;
			if(startDate.getTime() < p.date.getTime()) {
				var startHour = new Date(p.date.getFullYear(), p.date.getMonth(), p.date.getDate(), p.startHour, 0, 0);
				endDate = new Date(startHour.getTime() + aMinutes);
			}
			else{
				endDate = new Date(startDate.getTime() + aMinutes);
			}
			

			result = {
				start: startDate,
				end: endDate,
			}
			return result;
		},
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
				title: "Agregar reservaci\u00f3n",
				modal: true,
				resizable: false,
				width: 420,
				height: 430,
				buttons: [
					{
						type: "submit",
						text: "Guardar",
						click: function() {
							t.addValidateRules();
							
							var validate = $("#appointmentAdd").valid();
							if(validate == true) {
								var appointment = t.getModalValues($("#appointmentAdd"), 1);
								var start = new Date(appointment.start.substring(0, 4),
											appointment.start.substring(5, 7),
											appointment.start.substring(8, 10),
											appointment.start.substring(11, 13),
											appointment.start.substring(14, 16),
											0);
								var end = new Date(appointment.end.substring(0, 4),
											appointment.end.substring(5, 7),
											appointment.end.substring(8, 10),
											appointment.end.substring(11, 13),
											appointment.end.substring(14, 16),
											0);
								var appointmentTime = (end.getTime() - start.getTime()) / 3600000;
								if(appointmentTime < 12) {

								}
								var position = $(".tableBody").scrollTop();
								t.trigger("saveAppointment", [appointment, position]);
								$(this).dialog("close");
							}
						}
					},
					{
						text: "Cancelar",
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
		showEditAppointment: function(appointment) {
			var t = this;
			var p = this.parameters;

			/**
			 * Crear el contenido del formulario
			 */
			this.append(t.setModalStructure(2));
			$("#subject").focus();
			$("#resource").val(appointment.find(".x").val());

			/**
			 * 
			 */
			var a = new Array();
			$.each(p.appointments, function(index, val) {
				if(val.id == appointment.find(".id").val()) {
					a = val;
				}
			});
			$("#appointmentEdit #subject").val(a.subject);

			var lapse = {
				start: a.start,
				end: a.end,
			};
			t.setModalDates(lapse);
			$("#appointmentEdit #description").val(a.description);
			$("#appointmentEdit #checked").prop("checked", (a.checked == "Si" ? true : false));
			$("#appointmentEdit #resource").val(a.room);
			$("#appointmentEdit #empresa_id").val(a.empresa_id);
			$("#appointmentEdit #empresa").val(a.empresa);
			$("#appointmentEdit #socio_id").val(a.socio_id);
			$("#appointmentEdit #socio").val(a.socio);

			/**
			 * Permitir al usuario que agregue opciones para campos
			 */
			t.trigger("appointmentDialogEdit", [appointment.find(".id").val()]);

			/**
			 * Convertir el formulario en un dialogo
			 */
			$(".dialog").dialog({
				title: "Editar reservaci\u00f3n",
				modal: true,
				resizable: false,
				width: 420,
				height: 470,
				buttons: [
					{
						text: "Editar",
						click: function() {
							t.addValidateRules();

							var validate = $("#appointmentEdit").valid();
							if(validate == true) {
								var param = t.getModalValues($("#appointmentEdit"), 2);
								param.id = appointment.find(".id").val();
								param.type = "edit";
								var position = $(".tableBody").scrollTop();
								t.trigger("editAppointment", [param, null, position]);
								$(this).dialog("close");
							}
						}
					},
					{
						text: "Cancelar",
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
			$.each($(appointment).attr("class").split(/\s+/), function(index, val) {
				if(val == "scheduler-previous-appointment") {
					disableEdit = true;
				}
			});
			if(disableEdit) {
				$(".ui-dialog-buttonpane button:contains('Editar')").attr("disabled", true)
                                              .addClass("ui-state-disabled");
			}

		},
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
				var start = new Date($("#start").val().substring(0, 4),
							$("#start").val().substring(5, 7),
							$("#start").val().substring(8, 10),
							$("#start").val().substring(11, 13),
							$("#start").val().substring(14, 16),
							0);
				var end = new Date($("#end").val().substring(0, 4),
							$("#end").val().substring(5, 7),
							$("#end").val().substring(8, 10),
							$("#end").val().substring(11, 13),
							$("#end").val().substring(14, 16),
							0);
				var appointmentTime = (end.getTime() - start.getTime()) / 3600000;
				if(appointmentTime > 12) {
					result = false;
				}
			    return result;
			}, "El tamaño de la reservación debe ser menor a 12 horas");
			$("#appointmentAdd, #appointmentEdit").validate({
				ignore: "",
				rules: {
					subject: "required",
					start: "required",
					end: {
						required: true,
						validateAppointmentTime: true,
					},
					description: "required",
					empresa_id: "required",
					resource: "required",
					empresa: {
						required: {
							depends: function(element) {
								if($("#empresa_id").val() == ""){
		                            return true;
		                        }
		                        return false;
					        }
						},
		                
					},
					socio: {
						required: {
							depends: function(element) {
								if($("#socio_id").val() == ""){
		                            return true;
		                        }
		                        return false;
					        }
						},
					},
				},
				messages: {
					subject: {
						required: "Este campo es requerido",
					},
					start: {
						required: "Este campo es requerido",
					},
					end: {
						required: "Este campo es requerido",
						uniqueUserName: "El tamaño de la reservación debe ser menor a 12 horas",
					},
					description: {
						required: "Este campo es requerido",
					},
					resource: {
						required: "Este campo es requerido",
					},
					empresa: {
						required: "Este campo es requerido",
					},
					socio: {
						required: "Este campo es requerido",
					}
				}
			});
			return;
		},
		showDeleteAppointment: function(id) {
			var t = this;
			var p = this.parameters;
			var a = new Array();
			$.each(p.appointments, function(index, val) {
				if(val.id == id) {
					a = val;
				}
			});
			this.append(t.showConfirmModal(a));

			$(".dialog").dialog({
				title: "Editar reservaci\u00f3n",
				modal: true,
				resizable: false,
				width: 400,
				height: 140,
				buttons: [
					{
						text: "Aceptar",
						click: function() {
							var position = $(".tableBody").scrollTop();
							t.trigger("deleteAppointment", [id, position]);
							$(this).dialog("close");
						}
					},
					{
						text: "Cancelar",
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
		setModalStructure(param) {
			var p = this.parameters;
			var result = '';
			result += '<div class="dialog">'+
				'<form id="'+(param == 1 ? 'appointmentAdd' : 'appointmentEdit')+'">'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Asunto *'+
						'</div>'+
						'<div class="div70">'+
							'<input type="text" name="subject" id="subject" class="form-control" required />'+
						'</div>'+
					'</div>'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Fecha inicial *'+
						'</div>'+
						'<div class="div70">'+
							'<input type="text" name="start" id="start" class="form-control" required />'+
						'</div>'+
					'</div>'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Fecha final *'+
						'</div>'+
						'<div class="div70">'+
							'<input type="text" name="end" id="end" class="form-control" required />'+
						'</div>'+
					'</div>'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Descripci&oacute;n *'+
						'</div>'+
						'<div class="div70">'+
							'<textarea name="description" id="description" class="form-control" required ></textarea>'+
						'</div>'+
					'</div>';
			if(param == 2) {
				result += '<div class="div100">'+
							'<div class="div30">'+
								'Revisada *'+
							'</div>'+
							'<div class="div70">'+
								'<input type="checkbox" name="checked" id="checked" />'+
							'</div>'+
						'</div>';
			}
			result +=	'<div class="div100">'+
						'<div class="div30">'+
							'Salas *'+
						'</div>'+
						'<div class="div70">'+
							'<select name="resource" id="resource" class="form-control" required>';
			$.each(p.resources, function(index, value) {
				if(value.id != 0)
					result += 	'<option value="'+value.id+'">'+value.name+'</option>';
			});
			result +=		'</select>'+
						'</div>'+
					'</div>'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Empresa *'+
						'</div>'+
						'<div class="div70">'+
							'<input type="hidden" name="empresa_id" id="empresa_id" />'+
							'<input type="text" name="empresa" id="empresa" class="form-control" required />'+
						'</div>'+
					'</div>'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Socio *'+
						'</div>'+
						'<div class="div70">'+
							'<input type="hidden" name="socio_id" id="socio_id" />'+
							'<input type="text" name="socio" id="socio" class="form-control" required />'+
						'</div>'+
					'</div>'+
					'<div class="div100">'+
						'<div class="div30">'+
							'Servicios'+
						'</div>'+
						'<div class="div70">'+
							'<input type="text" name="servicios" id="servicios" class="form-control" />'+
						'</div>'+
					'</div>'+
				'</form>'+
			'</div>';

			return result;
		},
		showConfirmModal(appointment) {
			var p = this.parameters;
			var result = '';
			result += '<div class="dialog">'+
				'<form id="appointmentDelete">'+
					'<div class="div100">'+
						'¿Desea eliminar la reservaci&oacute;n '+appointment.subject+'?'+
					'</div>'+
				'</form>'+
			'</div>';

			return result;
		},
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
		setModalDates(lapse) {
			var t = this;
			var p = this.parameters;
			var dateToday = new Date();
			var minutes = Math.ceil(dateToday.getMinutes() / (60 / p.cellsInHour)) * (60 / p.cellsInHour);
			var minDate = new Date(dateToday.getFullYear(), dateToday.getMonth(), dateToday.getDate(), dateToday.getHours(), minutes, 0);
			var defaultValue = 0;
			if(lapse.start.getTime() < minDate.getTime()) {
				var aTime = lapse.end.getTime() - lapse.start.getTime();
				lapse.start = minDate;
				lapse.end = new Date(lapse.start.getTime() + aTime);
			}
			$("#start").datetimepicker({
				stepMinute: 15,
				dateFormat: "yy-mm-dd",
				timeFormat: "HH:mm",
				minDate: minDate,
				defaultValue: t.fullDateToDateTime(lapse.start),
				currentText: t.fullDateToDateTime(lapse.start),
				hour: lapse.start.getHours(),
				minute: lapse.start.getMinutes(),
				second: 0,
				onSelect: function(e) {
					var start = new Date(e.substring(0, 4),
											parseFloat(e.substring(5, 7)) - 1,
											e.substring(8, 10),
											e.substring(11, 13),
											e.substring(14, 16),
											0);
					var end = new Date(start);
					end.setHours(start.getHours() + 1);
					$("#end").datetimepicker("destroy");
					$("#end").datetimepicker({
						stepMinute: 15,
						dateFormat: "yy-mm-dd",
						timeFormat: "HH:mm",
						minDateTime: start,
						defaultValue: t.fullDateToDateTime(end),
						currentText: t.fullDateToDateTime(end),
						hour: lapse.end.getHours(),
						minute: lapse.end.getMinutes(),
						second: 0,
					});
					$("#end").val(t.fullDateToDateTime(end));
				}
			});
			$("#start").val(t.fullDateToDateTime(lapse.start));

			$("#end").datetimepicker({
				stepMinute: 15,
				dateFormat: "yy-mm-dd",
				timeFormat: "HH:mm",
				minDateTime: lapse.start,
				defaultValue: t.fullDateToDateTime(lapse.end),
				currentText: t.fullDateToDateTime(lapse.end),
				hour: lapse.end.getHours(),
				minute: lapse.end.getMinutes(),
				second: 0,
			});
			$("#end").val(t.fullDateToDateTime(lapse.end));
		},
		getModalValues(form, param) {
			var result = {
				subject: $(form).find("#subject").val(),
				start: $(form).find("#start").val(),
				end: $(form).find("#end").val(),
				description: $(form).find("#description").val(),
				resource: $(form).find("#resource").val(),
				empresa_id: $(form).find("#empresa_id").val(),
				empresa: $(form).find("#empresa").val(),
				socio_id: $(form).find("#socio_id").val(),
				socio: $(form).find("#socio").val(),
				servicios: $(form).find("#servicios").tokenInput("get"),
			}

			if(param == 2) {
				result.checked = $(form).find("#checked").prop("checked");
			}

			return result;
		},
		fullDateToDateTime(fullDate) {
		    var result = '';

		    result =    fullDate.getFullYear()+'-'+
		                ((parseFloat(fullDate.getMonth())+1) < 10 ? '0' : '')+(parseFloat(fullDate.getMonth())+1)+'-'+
		                (fullDate.getDate() < 10 ? '0' : '')+fullDate.getDate()+' '+
		                (fullDate.getHours() < 10 ? '0' : '')+fullDate.getHours()+':'+
		                (fullDate.getMinutes() < 10 ? '0' : '')+fullDate.getMinutes();


		    return result;
		},
		hourFormat(param) {
			var result = "";
			var p = this.parameters;

			if(p.dateFormat == 24) {
				result = (param < 10 ? "0" + param : param) + ":00";
			}
			else {
				if(param > 12) {
					param -= 12;
					a = "PM";
				}
				else {
					a = "AM";
				}
				result = (param < 10 ? "0" + param : param) + ":00 " + a;
			}

			return result;
		},
	});
})(jQuery);