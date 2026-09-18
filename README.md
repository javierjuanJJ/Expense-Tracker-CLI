# Expense Tracker CLI 💸

Aplicación de **línea de comandos (CLI) escrita en JavaScript / Node.js** para registrar, listar, actualizar, eliminar y resumir gastos personales. Los datos se persisten de forma permanente en un archivo plano `expenses.json` en la raíz del proyecto.

```bash
$ expense-tracker add --description "Lunch" --amount 20
Expense added successfully (ID: 1)
```

## Índice

1. [Funcionamiento](#funcionamiento)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Requisitos de instalación](#requisitos-de-instalación)
4. [Instalación](#instalación)
5. [Dominio de datos](#dominio-de-datos)
6. [Referencia de comandos](#referencia-de-comandos)
   - [Sintaxis y formato de los flags](#sintaxis-y-formato-de-los-flags)
   - [Subcomandos](#subcomandos)
   - [Casos de éxito probados](#casos-de-éxito-probados)
   - [Casos de error probados](#casos-de-error-probados)
   - [Códigos de salida](#códigos-de-salida)
7. [Ejemplos de uso](#ejemplos-de-uso)
8. [Tests](#tests)
9. [Licencia](#licencia)

---

## Funcionamiento

`expense-tracker` es un CLI sin dependencias externas que opera sobre un único archivo de datos (`expenses.json`). Toda lógica es **síncrona**: cada comando lee el estado actual del archivo, lo procesa en memoria y, si procede, lo reescribe inmediatamente.

1. **Entrada:** se reciben el subcomando (`add`, `update`, `delete`, `list`, `summary`) y sus flags desde `process.argv`.
2. **Parsing:** `lib/args.js` interpreta únicamente flags en formato `--key <valor>` separado por espacios. Los tokens que no empiezan por `--` se ignoran.
3. **Validación:** `lib/validator.js` y `lib/dates.js` validan ID, monto, descripción, fecha y mes antes de tocar el archivo. Ante cualquier irregularidad se lanza un error tipado (`ValidationError`, `NotFoundError` o `FileError`).
4. **Persistencia:** `lib/file.js` lee/escribe `expenses.json`. Si el archivo no existe se interpreta como lista vacía; si está corrupto (JSON inválido o no-array) se informa del error **sin sobrescribir** los datos.
5. **Salida:** los resultados se imprimen en `stdout` y los errores en `stderr`. No se muestran trazas internas.

### Flujo del comando

```mermaid
flowchart TD
    A[expense-tracker &lt;comando&gt;] --> B{Comando reconocido?}
    B -- No --> C[Unknown command + uso · exit 1]
    B -- add --> D[Validar descripción, monto y fecha]
    D -- ok --> E[Calcular max ID + 1 y añadir]
    E --> G[Escribir expenses.json]
    B -- update --> H[Validar ID y al menos un campo]
    H -- ok --> I[Mezclar cambios y guardar]
    B -- delete --> J[Validar ID]
    J -- ok --> K[Eliminar y guardar]
    B -- list --> L[Leer y renderizar tabla]
    B -- summary --> M[Validar mes opcional]
    M -- ok --> N[Sumar gastos total o por mes]
    G & I & K --> P[stdout: mensaje de éxito · exit 0]
    L --> P
    N --> P
    D & H & J & M -- error --> Q[stderr: mensaje claro · exit 1]
```

### Flujo de datos (archivo)

```mermaid
flowchart LR
    CLI[Comando CLI] --> V[lib/validator] --> EXP[lib/expenses]
    EXP --> FILE[lib/file.js]
    FILE -->|lectura| JSON[expenses.json]
    JSON -->|escritura| FILE
    EXP --> DISP[lib/display] --> OUT[stdout]
    V -.error.-> ERR[lib/errors] --> ERR_OUT[stderr · exit 1]
```

---

## Estructura del proyecto

```
Expense-Tracker-CLI/
├── app.js                 # Controlador padre: entrada, switch de comandos, try/catch global
├── package.json           # Metadatos, binario y versión de Node requerida
├── .gitignore             # Ignora node_modules/ y expenses.json
├── consts/                # Constantes puras
│   ├── commands.js        #   Subcomandos disponibles (add/update/delete/list/summary)
│   ├── messages.js        #   Mensajes de éxito y de uso
│   ├── months.js          #   Nombres de los 12 meses
│   └── filenames.js       #   Nombre del archivo de datos (expenses.json)
└── lib/                   # Lógica reutilizable (lanza errores tipados)
    ├── args.js            #   Parseo de argumentos de la CLI
    ├── validator.js       #   Validación de ID, monto, descripción; construcción de payloads
    ├── dates.js           #   Fecha de hoy, validación YYYY-MM-DD y extracción de mes
    ├── file.js            #   Lectura/escritura de expenses.json
    ├── expenses.js        #   CRUD y resumen de gastos
    ├── display.js         #   Renderizado de tabla y de totales
    └── errors.js          #   Clases de error (Validation, NotFound, File)
```

`app.js` es el único punto de entrada: resuelve el comando, delega en la capa `lib/` correspondiente y captura los errores tipados para imprimirlos de forma amigable.

---

## Requisitos de instalación

| Requisito | Valor |
| --------- | ----- |
| Runtime | **Node.js >= 14** (declarado en `engines`) |
| Dependencias externas | **Ninguna** (JavaScript puro, solo módulos del core de Node) |
| SO | Cualquiera con Node.js (Linux, macOS, Windows) |
| Variables de entorno | **Ninguna** |
| Configuración | **Ninguna** (tarjeta de datos fija en la raíz del proyecto) |

> El archivo de datos `expenses.json` se crea automáticamente en la raíz del proyecto la primera vez que se guarda un gasto. No es configurable.

---

## Instalación

1. **Requisito previo:** consulta la [sección de requisitos](#requisitos-de-instalación).

2. **Clona o copia** el proyecto en tu máquina:

   ```bash
   git clone <url-del-repositorio>
   cd Expense-Tracker-CLI
   ```

3. **Instala las dependencias** (no hay externas, pero deja el entorno listo):

   ```bash
   npm install
   ```

4. **Ejecuta directamente** con Node:

   ```bash
   node app.js add --description "Lunch" --amount 20
   ```

   — o **registra el comando global** `expense-tracker`:

   ```bash
   npm link
   expense-tracker add --description "Lunch" --amount 20
   ```

   También funciona con `npm start` (equivale a `node app.js`).

---

## Dominio de datos

### Entradas

| Dato | Formato | Reglas | Ejemplo |
| ---- | ------- | ------ | ------- |
| Subcomando | `add` / `update` / `delete` / `list` / `summary` | Debe ser el primer argumento | `add` |
| Flags | `--clave <valor>` (separados por espacio) | Ver [sintaxis de flags](#sintaxis-y-formato-de-los-flags) en la referencia | `--amount 20` |
| `id` | número entero | Positivo y entero (`> 0`) | `--id 1` |
| `description` | texto | No vacía ni solo espacios; se recorta | `--description "Lunch"` |
| `amount` | número real | Finito y positivo (`> 0`) | `--amount 15.50` |
| `date` | `YYYY-MM-DD` | Fecha real del calendario; por defecto la de hoy | `--date 2026-08-05` |
| `month` | entero | 1 a 12; solo para `summary` | `--month 8` |

### Salidas

| Tipo | Canal | Ejemplo |
| ---- | ----- | ------- |
| Mensajes de éxito | `stdout` | `Expense added successfully (ID: 1)` |
| Tabla / totales | `stdout` | `Total expenses: $70.5` |
| Uso/ayuda (comando no reconocido) | `stdout` | `Unknown command: (none)` + ayuda |
| Errores | `stderr` | `Error: Invalid amount "-20". ...` |

### Persistencia

`expenses.json` es un **array de objetos** con esta estructura:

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

| Campo | Tipo | Reglas |
| ----- | ---- | ------ |
| `id` | number | Único, entero y positivo. Se asigna automáticamente como `máximo ID existente + 1`, por lo que **no se reutilizan** IDs tras un `delete`. |
| `description` | string | Texto ya recortado (sin espacios iniciales/finales). |
| `amount` | number | Monto positivo guardado como aparece (ej. `15.5`, no `15.50`). |
| `date` | string | Fecha `YYYY-MM-DD` (por defecto la fecha del sistema; los gastos sin fecha se guardan con la fecha del día). |

**Comportamiento del archivo:**
- Si `expenses.json` no existe, se trata como lista vacía (`list` → `No expenses recorded yet.` y `summary` → `Total expenses: $0`).
- Si el JSON es inválido se muestra el error `Could not read the "expenses.json" file. It may be corrupted or the directory is not readable.`
- Si el JSON es válido pero **no es un array** se muestra `The file "expenses.json" is corrupted. It must contain a JSON array.`
- En ambos casos de corrupción la aplicación sale con código `1` y **no sobrescribe** el archivo.

---

## Referencia de comandos

### Sintaxis y formato de los flags

Comportamientos verificados del parser:

- Solo se aceptan flags en formato **`--clave <valor>` separados por espacio**. La forma `--clave=valor` **no se soporta** (la clave se interpreta como `clave=valor` y el valor queda vacío).
- **No existen flags cortos** (`-d` no es lo mismo que `--description`) ni flags booleanos ni `--help`, `-h` ni `--version`: si se pasan, se tratan como *comando desconocido* y se imprime el uso (salida `1`).
- El **orden de los flags es libre** y los **flags desconocidos se ignoran**.
- Si un flag se **repite**, gana el **último valor**.
- Si un flag aparece al final sin valor, se interpreta como valor vacío (`"descripción"` vacía, monto faltante, o fecha = hoy).

### Subcomandos

| Comando | Flags | Descripción |
| ------- | ----- | ----------- |
| `add` | `--description <texto>` `--amount <n>` `[--date YYYY-MM-DD]` | Registra un nuevo gasto y devuelve su ID. |
| `update` | `--id <n>` + al menos uno de `--description` `--amount` `--date` | Modifica solo los campos indicados de un gasto existente. |
| `delete` | `--id <n>` | Elimina un gasto por su ID. |
| `list` | *(ninguno)* | Muestra la tabla `ID \| Date \| Description \| Amount`. |
| `summary` | `[--month <1-12>]` | Muestra el total de gastos (opcionalmente filtrado por mes). |

### Casos de éxito probados

> Cada fila fue ejecutada con Node.js v24 y comprobada su salida real y su código de salida.

#### `add`

| Comando | Salida real | Exit |
| ------- | ----------- | ---- |
| `add --description "Lunch" --amount 20` | `Expense added successfully (ID: 1)` | `0` ✔ |
| `add --description "Dinner" --amount 15.50 --date 2026-08-05` | `Expense added successfully (ID: 2)` | `0` ✔ |
| `add --description "Breakfast" --amount 30 --date 2026-07-01` | `Expense added successfully (ID: 3)` | `0` ✔ |
| `add --description "Coffee" --amount 5` | `Expense added successfully (ID: 4)` | `0` ✔ |
| `add --date 2026-03-01 --amount 5 --description "Test"` (orden libre) | `Expense added successfully (ID: 5)` | `0` ✔ |
| `add --description "Lunch" --amount 20 --date 2028-02-29` (año bisiesto) | `Expense added successfully (ID: 6)` | `0` ✔ |

> El ID se calcula como `máximo ID actual + 1`. Tras borrar gastos no se reutilizan IDs: si tras eliminar el `3` se añade uno nuevo, recibirá el siguiente disponible al máximo.

#### `update`

| Comando | Salida real | Exit |
| ------- | ----------- | ---- |
| `update --id 1 --description "Lunch & Coffee" --amount 25` | `Expense updated successfully` | `0` ✔ |
| `update --id 1 --description "Solo descripción"` | `Expense updated successfully` | `0` ✔ |
| `update --id 1 --amount 40` | `Expense updated successfully` | `0` ✔ |
| `update --id 1 --date 2026-08-20` | `Expense updated successfully` | `0` ✔ |
| `update --id 1 --description "Todo" --amount 40 --date 2026-09-01` | `Expense updated successfully` | `0` ✔ |

> Solo se actualizan los campos indicados; el resto permanece igual.

#### `delete`

| Comando | Salida real | Exit |
| ------- | ----------- | ---- |
| `delete --id 9` | `Expense deleted successfully` | `0` ✔ |

#### `list`

| Comando | Salida real | Exit |
| ------- | ----------- | ---- |
| `list` (con datos) | Tabla `ID \| Date \| Description \| Amount` con columnas alineadas | `0` ✔ |
| `list` (sin datos) | `No expenses recorded yet.` | `0` ✔ |

#### `summary`

| Comando | Salida real | Exit |
| ------- | ----------- | ---- |
| `summary` | `Total expenses: $183.5` | `0` ✔ |
| `summary --month 8` | `Total expenses for August: $55.75` | `0` ✔ |
| `summary --month 7` | `Total expenses for July: $42.75` | `0` ✔ |
| `summary --month 2` | `Total expenses for February: $20` | `0` ✔ |

> `summary --month` con valor vacío (`""`) se interpreta como **sin mes** y devuelve el total general.

### Casos de error probados

> En todos los casos de error la aplicación termina con código de salida `1` y el mensaje se imprime en `stderr`. Un comando no reconocido imprime en su lugar el mensaje + uso en `stdout`.

#### `add`

| Comando | Causa | Salida real |
| ------- | ----- | ----------- |
| `add --amount 20` | Falta descripción | `Error: Missing or empty flag --description. Please provide a short description (e.g. --description "Lunch").` |
| `add --description "Lunch"` | Falta monto | `Error: Missing required flag --amount. Please provide the expense amount (e.g. --amount 20).` |
| `add --description "" --amount 20` | Descripción vacía | `Error: Missing or empty flag --description. ...` |
| `add --description "   " --amount 20` | Descripción solo espacios | `Error: Missing or empty flag --description. ...` |
| `add --description "Lunch" --amount -20` | Monto negativo | `Error: Invalid amount "-20". The amount must be a positive number (e.g. --amount 20).` |
| `add --description "Lunch" --amount 0` | Monto cero | `Error: Invalid amount "0". The amount must be a positive number (e.g. --amount 20).` |
| `add --description "Lunch" --amount abc` | Monto no numérico | `Error: Invalid amount "abc". The amount must be a positive number (e.g. --amount 20).` |
| `add --description "Lunch" --amount 1e400` | Monto desbordado (∞) | `Error: Invalid amount "1e400". The amount must be a positive number (e.g. --amount 20).` |
| `add --description "Lunch" --amount 20 --date 2026-13-40` | Fecha inexistente | `Error: Invalid date "2026-13-40". The date does not exist in the calendar.` |
| `add --description "Lunch" --amount 20 --date 17-08-2026` | Formato incorrecto | `Error: Invalid date "17-08-2026". Use the YYYY-MM-DD format (e.g. --date 2026-08-17).` |
| `add --description "Lunch" --amount 20 --date 2026-02-29` | 29-feb no bisiesto | `Error: Invalid date "2026-02-29". The date does not exist in the calendar.` |
| `add --description "Lunch" --amount 20 --date 2026-00-10` | Mes 00 | `Error: Invalid date "2026-00-10". The date does not exist in the calendar.` |

#### `update`

| Comando | Causa | Salida real |
| ------- | ----- | ----------- |
| `update --id 1` | Sin campos a actualizar | `Error: Nothing to update. Provide at least one of: --description, --amount, --date.` |
| `update --id 999 --amount 30` | ID inexistente | `Error: Expense with ID 999 was not found.` |
| `update --id 0 --amount 30` | ID no positivo | `Error: Invalid ID "0". The ID must be a positive integer (e.g. --id 1).` |
| `update --id abc --amount 30` | ID no numérico | `Error: Invalid ID "abc". The ID must be a positive integer (e.g. --id 1).` |
| `update --id 1.5 --amount 30` | ID no entero | `Error: Invalid ID "1.5". The ID must be a positive integer (e.g. --id 1).` |
| `update --id 1 --amount -5` | Monto negativo | `Error: Invalid amount "-5". The amount must be a positive number (e.g. --amount 20).` |
| `update --id 1 --date 2026-02-30` | Fecha inexistente | `Error: Invalid date "2026-02-30". The date does not exist in the calendar.` |
| `update --id 1 --date 17/08/2026` | Formato incorrecto | `Error: Invalid date "17/08/2026". Use the YYYY-MM-DD format (e.g. --date 2026-08-17).` |

> ⚠️ Comportamiento importante en `update`: un flag **vacío se ignora** en lugar de fallar. Por ejemplo, `update --id 1 --description "" --amount 5` **se ejecuta correctamente** (exit `0`) y solo actualiza el monto; la descripción vacía es descartada. La descripción solo debe ser no vacía cuando realmente se pasa un valor.

#### `delete`

| Comando | Causa | Salida real |
| ------- | ----- | ----------- |
| `delete --id 999` | ID inexistente | `Error: Expense with ID 999 was not found.` |
| `delete --id 0` | ID no positivo | `Error: Invalid ID "0". The ID must be a positive integer (e.g. --id 1).` |
| `delete` | Falta ID | `Error: Missing required flag --id. Please provide the expense ID (e.g. --id 1).` |
| `delete --id` | Flag sin valor | `Error: Missing required flag --id. ...` |

#### `summary`

| Comando | Causa | Salida real |
| ------- | ----- | ----------- |
| `summary --month 0` | Mes menor que 1 | `Error: Invalid month "0". The month must be an integer between 1 and 12 (e.g. --month 8).` |
| `summary --month 13` | Mes mayor que 12 | `Error: Invalid month "13". The month must be an integer between 1 and 12 (e.g. --month 8).` |
| `summary --month abc` | Mes no numérico | `Error: Invalid month "abc". The month must be an integer between 1 and 12 (e.g. --month 8).` |

#### Comando global y archivo

| Comando / situación | Causa | Salida real |
| ------------------- | ----- | ----------- |
| `expense-tracker` | Sin comando | `Unknown command: (none)` + uso |
| `expense-tracker foobar` | Comando inexistente | `Unknown command: foobar` + uso |
| `expense-tracker --help` | No existe `--help` | `Unknown command: --help` + uso |
| `expense-tracker -h` | No existe `-h` | `Unknown command: -h` + uso |
| `expense-tracker --version` | No existe `--version` | `Unknown command: --version` + uso |
| `list` con `expenses.json` corrupto | JSON inválido | `Error: Could not read the "expenses.json" file. It may be corrupted or the directory is not readable.` |
| `list` con `expenses.json` no-array | `{"a": 1}` en el archivo | `Error: The file "expenses.json" is corrupted. It must contain a JSON array.` |

### Códigos de salida

| Código | Significado |
| ------ | ----------- |
| `0` | Éxito (comando ejecutado). |
| `1` | Error de validación, gasto no encontrado, error de archivo o comando desconocido. |

---

## Ejemplos de uso

Sesión completa desde un archivo vacío (números y salidas reales):

```bash
$ node app.js add --description "Lunch" --amount 20
Expense added successfully (ID: 1)

$ node app.js add --description "Dinner" --amount 15.50 --date 2026-08-05
Expense added successfully (ID: 2)

$ node app.js add --description "Breakfast" --amount 30 --date 2026-07-01
Expense added successfully (ID: 3)

$ node app.js add --description "Coffee" --amount 5 --date 2026-08-20
Expense added successfully (ID: 4)

$ node app.js list
ID | Date       | Description | Amount
--|----------|-----------|------
1  | 2026-09-18 | Lunch       | $20
2  | 2026-08-05 | Dinner      | $15.5
3  | 2026-07-01 | Breakfast   | $30
4  | 2026-08-20 | Coffee      | $5

$ node app.js summary
Total expenses: $70.5

$ node app.js summary --month 8
Total expenses for August: $20.5

$ node app.js summary --month 7
Total expenses for July: $30

$ node app.js update --id 2 --amount 17.50
Expense updated successfully

$ node app.js summary --month 8
Total expenses for August: $22.5

$ node app.js delete --id 3
Expense deleted successfully

$ node app.js summary
Total expenses: $42.5
```

> Las descripciones con caracteres especiales no necesitan escapado especial: `add --description 'Lunch "quoted"' --amount 20` funciona correctamente.

---

## Tests

**No existe suite de tests automatizada** en el repositorio (sin dependencias, sin carpeta de tests y `package.json` solo define `start`). El comportamiento documentado en la [Referencia de comandos](#referencia-de-comandos) fue verificado de forma manual ejecutando cada comando contra una copia limpia del proyecto en Node.js v24.

Para probar manualmente en un entorno aislado sin tocar el archivo real:

```bash
# Usa una copia en /tmp para no pisar tu expenses.json
rm -rf /tmp/expense-test && mkdir -p /tmp/expense-test
cp app.js package.json consts lib /tmp/expense-test/
node /tmp/expense-test/app.js add --description "Lunch" --amount 20
```

---

## Licencia

Licencia **MIT** (declarada en `package.json`). El proyecto se distribuye sin fichero `LICENSE` adjunto en el repositorio.