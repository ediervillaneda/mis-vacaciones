# Mis Vacaciones

App web para encontrar las mejores fechas de vacaciones según los festivos de Colombia.
Reescritura en Vue 3 + TypeScript de la versión en C# (`VacationOptimizer`).

## Comandos

```bash
npm install
npm run dev      # servidor local
npm test         # pruebas
npm run build    # genera dist/
```

## Festivos

Se calculan en `src/lib/holidays.ts` (fijos, Ley Emiliani, Pascua y Ley 2578 de 2026).
Si cambia la ley, se ajustan las reglas allí.
