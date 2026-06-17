# Scheduler

## 🌟 Features
- Visualiza tus citas de forma gráfica.
- Configura tus citas con un formulario personalizado.
- Agrega, modifica y quita tus citas a tu gusto.

## 📸 Preview
![List cards](docs/04-list-cards.png)


## 📝 Add Appointment
1. Para agregar una cita presiona y arrastra el mouse en el espacio que desees agregar la cita.

![Drag select](docs/02-drag-select.png)

2. Al soltar el mouse se abrirá un formulario para agregar la cita.

![Show add appointment](docs/03-show-add.png)

3. Rellena los datos de la cita y presiona guardar.

## 🔧 Edit Appointment
1. Para editar una cita da doble clic en una cita o clic derecho y selecciona editar.

![Context menu](docs/05-context-menu.png)

2. Para ambos casos Agregar y editar, se mostrará la hora de inicio y fin de la cita.

![Show edit appointment](docs/06-show-edit.png)

3. La fecha de inicio estará limitada a la fecha inicial establecida por el usuario.


![Date range start](docs/06.1-edit-range-start.png)

4. La fecha de fin estará limitada a la fecha inicial + 1 hora. Para que no se permita citas de menos de 1 hora.


![Date range end](docs/06.2-edit-range-end.png)

## ❌ Delete Appointment
1. Para eliminar una cita da clic derecho en una cita y selecciona eliminar.

![Context menu delete](docs/07-context-delete.png)

2. Se mostrará un mensaje de confirmación.

![Confirmation delete](docs/08-show-delete.png)

## 📂 How to use it?

```javascript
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
  appointments: [
    { id: 1, subject: "test1", description: "test1", ...{}},
    { id: 2, subject: "test2", description: "test2", ...{}},
    { id: 3, subject: "test3", description: "test3", ...{}},
    { id: 4, subject: "test4", description: "test4", ...{}},
    { id: 5, subject: "test5", description: "test5", ...{}},
  ],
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
```