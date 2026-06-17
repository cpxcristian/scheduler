const appointments = [
  {
    id: 1,
    subject: "Junta Semanal",
    description: "Junta inicial",
    room: 1,
    checked: false,
    empresa_id: 1,
    empresa: "Nombre empresa",
    socio_id: 1,
    socio: "Nombre socio",
    start: new Date(new Date().toISOString().substring(0, 10) + " 10:00"),
    end: new Date(new Date().toISOString().substring(0, 10) + " 11:00"),
    appointmentType: 1,
    background: "#7ABFC0",
    coffee: 1,
    paqueteria: 1,
  },
  {
    id: 2,
    subject: "Reunión de Ventas",
    description: "Reunión con cliente",
    room: 1,
    checked: false,
    empresa_id: 1,
    empresa: "Nombre empresa",
    socio_id: 1,
    socio: "Nombre socio",
    start: new Date(new Date().toISOString().substring(0, 10) + " 11:00"),
    end: new Date(new Date().toISOString().substring(0, 10) + " 12:00"),
    appointmentType: 1,
    background: "#7ABFC0",
    coffee: 0,
    paqueteria: 1,
  },
  {
    id: 1,
    subject: "Presentación",
    description: "Presentación de servicios",
    room: 2,
    checked: false,
    empresa_id: 1,
    empresa: "Nombre empresa",
    socio_id: 1,
    socio: "Nombre socio",
    start: new Date(new Date().toISOString().substring(0, 10) + " 10:00"),
    end: new Date(new Date().toISOString().substring(0, 10) + " 11:00"),
    appointmentType: 1,
    background: "#7ABFC0",
    coffee: 1
  },
  {
    id: 2,
    subject: "Reunión con Cliente",
    description: "Reunión programada",
    room: 2,
    checked: false,
    empresa_id: 1,
    empresa: "Nombre empresa",
    socio_id: 1,
    socio: "Nombre socio",
    start: new Date(new Date().toISOString().substring(0, 10) + " 11:00"),
    end: new Date(new Date().toISOString().substring(0, 10) + " 12:00"),
    appointmentType: 1,
    background: "#7ABFC0"
  },
];

$("#scheduler").scheduler({
  date: new Date(new Date().toISOString().substring(0, 10) + " 00:00:00"),
  height: 600,
  rowsHeight: 20,
  columnsMinWidth: 120,
  // Son las columnas, puede ser cualquier cosa y cualquier cantidad
  resources: [
    { id: 1, name: "Sala1" },
    { id: 2, name: "Sala2" },
    { id: 3, name: "Sala3" },
    { id: 4, name: "Sala4" },
    { id: 5, name: "Sala5" },
  ],
  // Son las citas que ya existen
  appointments: appointments,
  // Son los campos que se muestran en el modal al crear o editar una cita
  appointmentModalFields: [
    {id: 'subject', type: 'text', required: true},
    {id: 'start', type: 'text', required: true},
    {id: 'end', type: 'text', required: true},
    {id: 'description', type: 'textarea', required: false},
    {id: 'checked', type: 'checkbox', required: false},
    {id: 'resource', type: 'select', required: true, elements: 'resources'},
    {id: 'empresa', type: 'text', required: false},
    {id: 'socio', type: 'text', required: false},
    {id: 'servicios', type: 'text', required: false},
  ],
  // Son los iconos que se muestran en la cita
  appointmentIcons: [
    { name: "coffee", label: "Café", src: "img/iconos/cafe.png" },
    { name: "paqueteria", label: "Paqueteria", src: "img/iconos/paqueteria.png" }
  ],
  resourcesLabels: ["Id", "Nombre"],
  view: 'day',
  cellsInHour: 4,
  startHour: 6,
  endHour: 23,
  dateFormat: 24,
  // Función para guardar, recibe un FormData con los datos de la cita
  handleSave: function (form) {
    console.log(form);
  },
  // Función para actualizar, recibe un FormData con los datos de la cita
  handleUpdate: function (form) {
    console.log(form);
  },
  // Función para eliminar, recibe el objeto de la cita { id: 1, subject: "test1", description: "test1", ...{}}
  handleDelete: function (appointment) {
    console.log(appointment);
  }
});