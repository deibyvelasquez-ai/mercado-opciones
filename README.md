# OPTIONS ACADEMY · Learn. Practice. Master.

Plataforma educativa bilingüe (**Español / English**) para comprender el mercado de opciones financieras, practicar con capital virtual sin riesgo y analizar estrategias de payoff al vencimiento y antes del vencimiento.

> **Aviso educativo**: Options Academy es una plataforma estrictamente educativa. No constituye asesoramiento financiero personalizado y las cotizaciones del simulador son **datos ficticios/hipotéticos** únicamente para práctica.

## Arquitectura construida (Etapa 1 + Supabase + Strategy Lab)

- **Stack sin dependencias (Zero-build PWA)**: HTML5, CSS3 (Dark Mode principal + Light Mode), JavaScript modular y gráficos SVG interactivos (`manifest.webmanifest` + `sw.js`).
- **8 módulos funcionales completos**:
  1. **Dashboard**: Progreso académico, nivel actual, capital virtual demo, próximas clases y acceso rápido.
  2. **Academy**: 3 niveles (`Beginner`, `Intermediate`, `Advanced`) con temario completo.
  3. **Learning Center**: **10 lecciones bilingües interactivas** con diagramas SVG, ejemplos prácticos, comprobación rápida, descarga de guía `.md` y **Glosario bilingüe ES ↔ EN**.
  4. **Trading Simulator**: Simulador paper-trading con precios hipotéticos, cálculo de coste, break-even, escenario *what-if* al vencimiento e historial de operaciones abiertas/cerradas.
  5. **Strategy Lab**: Constructor y comparador de estrategias (`Long Call`, `Long Put`, `Covered Call`, `Cash-Secured Put`, `Bull Call Spread`, `Bear Put Spread`, `Long Straddle`, `Iron Condor`) diferenciando la **curva al vencimiento (T = 0)** frente al **valor teórico estimado antes del vencimiento (Black-Scholes)**.
  6. **Assessments**: Evaluaciones por nivel con corrección automática, retroalimentación y **certificados internos imprimibles** de formación privada.
  7. **Community**: Grupos por nivel, foro educativo, calendario de clases en directo y acceso a grupo privado por invitación (`PRO-2026`).
  8. **My Account + Panel Admin/Instructor**: Perfil bilingüe, niveles, planes comerciales hipotéticos (`Free`, `Premium`, `Community`), enlace de referidos, RGPD y panel para gestionar usuarios, publicar lecciones y programar clases.

## Cómo ejecutarla en local (Windows, sin instalar Node.js)

Ejecuta el servidor local incluido con PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-local.ps1
```

Luego abre en Chrome: `http://localhost:8080`

*(También puedes abrir `index.html` directamente en Chrome o probar al instante con los botones de Modo Demo: Student, Instructor o Administrator).*

## Cómo conectar tu proyecto real de Supabase

1. Crea un proyecto gratuito en [Supabase](https://supabase.com).
2. Ve al **SQL Editor** en Supabase y ejecuta completo el archivo [`supabase/schema.sql`](./supabase/schema.sql).
3. *(Opcional)* Ejecuta [`supabase/seed.sql`](./supabase/seed.sql) para cargar las clases en directo de ejemplo.
4. Copia tu **Project URL** y **anon public key** (Settings → API) y pégalos en:
   - El botón **"Conectar Supabase"** dentro de la aplicación, **o**
   - El archivo [`config.js`](./config.js).
5. Registra tu primer usuario desde la app. Para promoverlo a Administrador, ejecuta en SQL Editor:
   ```sql
   update public.profiles set role = 'admin', plan = 'community' where email = 'tu-email@ejemplo.com';
   ```

## Despliegue en Vercel

El proyecto incluye [`vercel.json`](./vercel.json) y es 100% estático: puedes conectarlo directamente desde GitHub en Vercel sin paso de compilación.
