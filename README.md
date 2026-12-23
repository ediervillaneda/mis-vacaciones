# Mis Vacaciones

App web que responde una pregunta: **¿cuándo tomo vacaciones para descansar más días seguidos?**

Con los días hábiles que tienes disponibles, prueba cada fecha posible y muestra las que juntan más fines de semana y festivos de Colombia.

![Pantalla principal](docs/captura.png)

## Qué puedes hacer

- Elegir cuántos días hábiles tienes (de 1 a 90) y para qué año.
- Ver las 10 mejores fechas de inicio.
- Probar una fecha específica.
- Ver el descanso día por día y en el calendario.
- Descargar las 10 mejores fechas en CSV.

Sigue el modo claro u oscuro del navegador. No tiene servidor, no guarda datos ni envía nada a terceros.

### Colores

| Color | Significado |
|---|---|
| Azul | Día hábil que gastas de tus vacaciones |
| Amarillo | Día libre que no gastas |
| Número rojo | Domingo o festivo |

## Cómo se calcula

1. **Día hábil:** lunes a viernes que no sea festivo.
2. **Inicio:** si la fecha elegida no es hábil, las vacaciones empiezan el siguiente día hábil.
3. **Fin:** el último de los días hábiles que gastas.
4. **Descanso real:** va desde el día siguiente a tu último día de trabajo hasta el día anterior a tu regreso. Incluye los fines de semana y festivos pegados antes y después.
5. **Ranking:** más días de descanso primero; en empate, la fecha más cercana.

El ranking es de un año, que se elige junto al resultado; por defecto, el siguiente. Las vacaciones empiezan y terminan dentro de ese año (el fin de semana o festivo pegado puede pasar a enero). En el año en curso, parte de hoy. Si escribes una fecha, el ranking parte de ella. Varias opciones pueden traslaparse.

### Ejemplo

Con 5 días hábiles desde el lunes 1 de febrero de 2027:

| | Fecha |
|---|---|
| Trabajas hasta | viernes 29 de enero |
| Vacaciones | lunes 1 a viernes 5 de febrero |
| Regresas | lunes 8 de febrero |
| **Descanso** | **30 de enero a 7 de febrero: 9 días** |

## Festivos de Colombia

Se calculan en [`src/lib/holidays.ts`](src/lib/holidays.ts), sin archivos ni servicios externos.

### Fecha fija

| Fecha | Festivo |
|---|---|
| 1 de enero | Año Nuevo |
| 1 de mayo | Día del Trabajo |
| 20 de julio | Independencia |
| 7 de agosto | Batalla de Boyacá |
| 8 de diciembre | Inmaculada Concepción |
| 25 de diciembre | Navidad |

### Trasladados al lunes (Ley Emiliani)

La Ley 51 de 1983 pasa estos festivos al lunes siguiente cuando no caen en lunes.

| Fecha | Festivo |
|---|---|
| 6 de enero | Reyes Magos |
| 19 de marzo | San José |
| 29 de junio | San Pedro y San Pablo |
| 9 de julio | Virgen del Rosario de Chiquinquirá (desde 2026) |
| 15 de agosto | Asunción de la Virgen |
| 12 de octubre | Día de la Raza |
| 1 de noviembre | Todos los Santos |
| 11 de noviembre | Independencia de Cartagena |

El festivo del 9 de julio lo creó la [Ley 2578 de 2026](https://www.mininterior.gov.co/noticias/gobierno-sanciona-ley-que-convierte-el-9-de-julio-en-nuevo-festivo-nacional/).

### Según la Pascua

| Festivo | Días desde el Domingo de Pascua |
|---|---|
| Jueves Santo | -3 |
| Viernes Santo | -2 |
| Ascensión del Señor | +43 (lunes) |
| Corpus Christi | +64 (lunes) |
| Sagrado Corazón | +71 (lunes) |

El Domingo de Pascua se obtiene con el algoritmo gregoriano de Meeus/Jones/Butcher.

En total son 19 festivos desde 2026. Si dos caen el mismo lunes, ese año hay un día festivo menos.

## Marco legal de las vacaciones

Resumen informativo del [Código Sustantivo del Trabajo](http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo.html). No es asesoría legal.

| Tema | Regla | Norma |
|---|---|---|
| Duración | 15 días hábiles consecutivos remunerados por cada año de servicio | Art. 186 |
| Cuándo se toman | El empleador fija la época, de oficio o a petición del trabajador, y avisa con 15 días de anticipación | Art. 187 |
| Pago en dinero | Por acuerdo escrito y a solicitud del trabajador, se puede pagar hasta la mitad | Art. 189 |
| Acumulación | Cada año se disfrutan al menos 6 días hábiles continuos, no acumulables; las partes pueden acordar acumular el resto hasta por 2 años (hasta 4 para cargos técnicos, especializados, de confianza, manejo o extranjeros) | Art. 190 |

La app **no** calcula cuántos días has causado ni lleva tu saldo: tú escribes cuántos tienes.

## Límites

- Supone semana laboral de **lunes a viernes**. Si trabajas los sábados, los resultados no aplican.
- No incluye días de descanso propios de tu empresa.
- Los festivos salen de las reglas vigentes. Si cambia la ley, hay que actualizar el código.
- Confirma las fechas con tu empleador antes de comprar tiquetes.

## Desarrollo

Requiere Node.js 22.12 o superior (22, 24 o 26 en adelante).

```bash
npm install
npm run dev       # servidor local
npm test          # pruebas
npm run build     # pruebas, revisión de tipos y genera dist/
npm run preview   # sirve dist/
```

`dist/` es un sitio estático con rutas relativas: se puede publicar en cualquier servidor o subcarpeta.

### Publicación

Sitio: <https://vacaciones.edier.me>

Cada `push` a `main` lo publica en Cloudflare Workers: corre las pruebas, compila y despliega según `wrangler.jsonc`. Cada rama tiene además una vista previa. `main` solo recibe cambios por Pull Request, y si una prueba falla no se puede mergear ni se publica.

### Estructura

```
src/
├── App.vue                  # pantalla principal
├── components/
│   ├── DayStrip.vue         # descanso día por día
│   ├── NumberStepper.vue    # control de días y año
│   └── RangeCalendar.vue    # calendario
├── lib/
│   ├── holidays.ts          # festivos
│   ├── vacation.ts          # simulación y ranking
│   ├── dates.ts             # fechas yyyy-MM-dd en UTC
│   ├── dayKind.ts           # color de cada día
│   └── csv.ts               # exportación
├── main.ts
└── style.css
```

Hecha con Vue 3, TypeScript, Vite y Vitest. Es una reescritura web de `VacationOptimizer`, una aplicación de consola en C#.

## Licencia

[MIT](LICENSE)
