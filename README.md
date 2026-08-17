# Expense Tracker CLI 💸

Aplicación de línea de comandos (CLI) escrita en **JavaScript / Node.js** para registrar, listar, actualizar, eliminar y resumir gastos personales. Los datos se persisten de forma permanente en un archivo plano `expenses.json`.

## 📑 Índice

1. [Descripción del proyecto](#-descripción-del-proyecto)
2. [Instalación](#-instalación)
3. [Explicación de todos los parámetros](#-explicación-de-todos-los-parámetros)
4. [Modelo de los datos](#-modelo-de-los-datos)
5. [Combinaciones de parámetros](#-combinaciones-de-parámetros)
   - [Casos de éxito](#casos-de-éxito)
   - [Casos de error](#casos-de-error)
6. [Estructura del proyecto](#-estructura-del-proyecto)

---

## 🚀 Descripción del proyecto

`expense-tracker` permite gestionar gastos desde la terminal con subcomandos simples:

```bash
$ expense-tracker add --description "Lunch" --amount 20
# Expense added successfully (ID: 1)

$ expense-tracker update --id 1 --description "Lunch & Coffee" --amount 25
# Expense updated successfully

$ expense-tracker delete --id 2
# Expense deleted successfully

$ expense-tracker list
# ID | Date       | Description    | Amount
# ---|------------|----------------|-------
# 1  | 2026-08-17 | Lunch & Coffee | $25

$ expense-tracker summary
# Total expenses: $60

$ expense-tracker summary --month 8
# Total expenses for August: $30
```

Todas las operaciones son **síncronas** y hacen lectura/escritura inmediata sobre `expenses.json`. Los errores de validación, de entradas inexistentes o de archivo se imprimen de forma clara y amigable en consola, sin mostrar trazas internas.

---

## ⚙️ Instalación

1. **Requisito previo:** Node.js **>= 14**.

2. **Clona o copia** el proyecto en tu máquina:

   ```bash
   git clone <url-del-repositorio>
   cd Expense-Tracker-CLI
   ```

3. **Instala las dependencias** (en este caso no hay dependencias externas, pero deja el entorno listo):

   ```bash
   npm install
   ```

4. **Ejecuta directamente** con Node:

   ```bash
   node app.js add --description "Lunch" --amount 20
   ```

   — o **usa el comando global** `expense-tracker`:

   ```bash
   npm link
   expense-tracker add --description "Lunch" --amount 20
   ```

   > El archivo de datos `expenses.json` se crea automáticamente en la raíz del proyecto cuando agregas el primer gasto.

---

## 🔧 Explicación de todos los parámetros

### Flags (opciones) comunes

| Flag              | Tipo     | Obligatorio | Descripción                                                                 |
| ----------------- | -------- | ----------- | --------------------------------------------------------------------------- |
| `--id <n>`        | entero   | según comando | ID numérico, positivo y entero, que identifica un gasto.                    |
| `--description`   | texto    | según comando | Descripción corta del gasto. No puede estar vacía.                          |
| `--amount <n>`    | número   | según comando | Monto del gasto. Debe ser un número real **positivo** (`> 0`).              |
| `--date YYYY-MM-DD` | fecha  | opcional    | Fecha del gasto en formato `YYYY-MM-DD`. Si se omite, se usa la fecha de hoy. |
| `--month <1-12>`  | entero   | opcional    | Mes sobre el que se calcula el resumen (solo para `summary`).               |

### Subcomandos

| Comando   | Flags                    | Descripción                                                         |
| --------- | ------------------------ | ------------------------------------------------------------------- |
| `add`     | `--description` `--amount` `[--date]` | Registra un nuevo gasto y devuelve su ID.                    |
| `update`  | `--id` + al menos uno de `--description` `--amount` `--date` | Modifica los campos indicados de un gasto. |
| `delete`  | `--id`                   | Elimina un gasto por su ID.                                         |
| `list`    | *(ninguno)*              | Muestra la tabla `ID \| Date \| Description \| Amount`.            |
| `summary` | `[--month]`              | Muestra el total de gastos (opcionalmente filtrado por mes).        |

---

## 🗃️ Modelo de los datos

`expenses.json` es un **array de objetos** (gastos). Cada objeto tiene la siguiente estructura:

```json
[
  {
    "id": 1,
    "description": "Lunch & Coffee",
    "amount": 25,
    "date": "2026-08-17"
  }
]
```

| Campo         | Tipo   | Descripción                                                           |
| ------------- | ------ | --------------------------------------------------------------------- |
| `id`          | número | Identificador único, entero y positivo. Se asigna automáticamente (`máximo existente + 1`). |
| `description` | string | Texto de la descripción del gasto.                                    |
| `amount`      | number | Monto total del gasto (siempre positivo).                             |
| `date`        | string | Fecha del gasto en formato `YYYY-MM-DD`.                              |

> **Nota sobre el archivo:** si `expenses.json` no existe se interpreta como una lista vacía. Si existen datos corruptos (JSON inválido o no-array), la aplicación informa del error sin sobrescribir los datos.

---

## 🧪 Combinaciones de parámetros

### ✅ Casos de éxito

#### `add`

| Comando                                                                      | Salida esperada                          |
| ---------------------------------------------------------------------------- | ---------------------------------------- |
| `expense-tracker add --description "Lunch" --amount 20`                      | `Expense added successfully (ID: 1)`     |
| `expense-tracker add --description "Dinner" --amount 15.50 --date 2026-08-05`| `Expense added successfully (ID: 2)`     |
| `expense-tracker add --description "Breakfast" --amount 30 --date 2026-07-01`| `Expense added successfully (ID: 3)`     |
| `expense-tracker add --description "Coffee" --amount 5`                      | `Expense added successfully (ID: 4)`     |

> El ID se calcula como `máximo ID actual + 1`, de modo que tras eliminar gastos no se reutilizan IDs.

#### `update`

| Comando                                                                            | Salida esperada                |
| ---------------------------------------------------------------------------------- | ------------------------------ |
| `expense-tracker update --id 1 --description "Lunch & Coffee" --amount 25`         | `Expense updated successfully` |
| `expense-tracker update --id 1 --description "Solo descripción"`                   | `Expense updated successfully` |
| `expense-tracker update --id 1 --amount 40`                                        | `Expense updated successfully` |
| `expense-tracker update --id 1 --date 2026-08-20`                                  | `Expense updated successfully` |
| `expense-tracker update --id 1 --description "Todo" --amount 40 --date 2026-09-01` | `Expense updated successfully` |

> Solo se actualizan los campos indicados; el resto permanece igual.

#### `delete`

| Comando                              | Salida esperada                |
| ------------------------------------ | ------------------------------ |
| `expense-tracker delete --id 2`      | `Expense deleted successfully` |

#### `list`

| Comando              | Salida esperada                                                                 |
| -------------------- | ------------------------------------------------------------------------------- |
| `expense-tracker list` (con datos) | Tabla `ID | Date | Description | Amount` con todos los gastos. |
| `expense-tracker list` (sin datos) | `No expenses recorded yet.`                                          |

#### `summary`

| Comando                          | Salida esperada                                   |
| -------------------------------- | ------------------------------------------------- |
| `expense-tracker summary`        | `Total expenses: $60`                             |
| `expense-tracker summary --month 8` | `Total expenses for August: $30`                |
| `expense-tracker summary --month 7` | `Total expenses for July: $30`                  |

---

### ❌ Casos de error

> En todos los casos de error la aplicación termina con código de salida `1`.

#### `add`

| Comando                                            | Causa                              | Salida esperada                                                                               |
| -------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------- |
| `add --amount 20`                                  | Falta descripción                  | `Error: Missing or empty flag --description. ...`                                               |
| `add --description "Lunch"`                        | Falta monto                        | `Error: Missing required flag --amount. ...`                                                    |
| `add --description "" --amount 20`                 | Descripción vacía                  | `Error: Missing or empty flag --description. ...`                                               |
| `add --description "Lunch" --amount -20`           | Monto negativo                     | `Error: Invalid amount "-20". The amount must be a positive number ...`                         |
| `add --description "Lunch" --amount 0`             | Monto cero                         | `Error: Invalid amount "0". The amount must be a positive number ...`                           |
| `add --description "Lunch" --amount abc`           | Monto no numérico                  | `Error: Invalid amount "abc". The amount must be a positive number ...`                         |
| `add --description "Lunch" --amount 20 --date 2026-13-40` | Fecha que no existe    | `Error: Invalid date "2026-13-40". The date does not exist in the calendar.`                    |
| `add --description "Lunch" --amount 20 --date 17-08-2026` | Formato de fecha incorrecto | `Error: Invalid date "17-08-2026". Use the YYYY-MM-DD format ...`                          |

#### `update`

| Comando                                      | Causa                     | Salida esperada                                                                           |
| -------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `update --id 1`                              | Sin campos a actualizar   | `Error: Nothing to update. Provide at least one of: --description, --amount, --date.`      |
| `update --id 999 --amount 30`                | ID inexistente            | `Error: Expense with ID 999 was not found.`                                                |
| `update --id 0 --amount 30`                  | ID no positivo            | `Error: Invalid ID "0". The ID must be a positive integer ...`                             |
| `update --id abc --amount 30`                | ID no numérico            | `Error: Invalid ID "abc". The ID must be a positive integer ...`                           |
| `update --id 1 --amount -5`                  | Monto negativo            | `Error: Invalid amount "-5". The amount must be a positive number ...`                     |
| `update --id 1 --date 2026-02-30`            | Fecha inexistente         | `Error: Invalid date "2026-02-30". The date does not exist in the calendar.`               |
| `update --id 1 --description "" --amount 5`  | Descripción vacía         | `Error: Missing or empty flag --description. ...`                                            |

#### `delete`

| Comando               | Causa          | Salida esperada                                                   |
| --------------------- | -------------- | ----------------------------------------------------------------- |
| `delete --id 999`     | ID inexistente | `Error: Expense with ID 999 was not found.`                       |
| `delete --id 0`       | ID no positivo | `Error: Invalid ID "0". The ID must be a positive integer ...`    |
| `delete`              | Falta ID       | `Error: Missing required flag --id. ...`                          |

#### `summary`

| Comando                   | Causa            | Salida esperada                                                               |
| ------------------------- | ---------------- | ----------------------------------------------------------------------------- |
| `summary --month 0`       | Mes inválido     | `Error: Invalid month "0". The month must be an integer between 1 and 12 ...` |
| `summary --month 13`      | Mes inválido     | `Error: Invalid month "13". The month must be an integer between 1 and 12 ...`|
| `summary --month abc`     | Mes no numérico  | `Error: Invalid month "abc". The month must be an integer between 1 and 12 ...`|

#### Comando global

| Comando                   | Causa              | Salida esperada                  |
| ------------------------- | ------------------ | -------------------------------- |
| `expense-tracker`         | Sin comando        | `Unknown command: (none)` + uso. |
| `expense-tracker foobar`  | Comando inexistente| `Unknown command: foobar` + uso. |

---

## 📁 Estructura del proyecto

```
Expense-Tracker-CLI/
├── app.js                 # Controlador padre (entrada, try/catch globales)
├── package.json
├── .gitignore
├── consts/                # Constantes puras
│   ├── commands.js        #   Subcomandos disponibles
│   ├── messages.js        #   Mensajes de salida / uso
│   ├── months.js          #   Nombres de los meses
│   └── filenames.js       #   Nombre del archivo de datos
└── lib/                   # Lógica atómica (lanza errores tipados)
    ├── args.js            #   Parseo de argumentos de la CLI
    ├── validator.js       #   Validación de flags y entradas
    ├── dates.js           #   Utilidades de fecha
    ├── file.js            #   Lectura/escritura de expenses.json
    ├── expenses.js        #   CRUD y resumen de gastos
    ├── display.js         #   Formato de tabla y totales
    └── errors.js          #   Clases de error (Validation, NotFound, File)
```