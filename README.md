# WeRide Frontend

Aplicación Angular 20 de WeRide para autenticación, perfiles, vehículos, reservas, viajes, historial, planes y notificaciones. Incluye la simulación de un viaje y su finalización mediante la API del backend de microservicios.

## Ejecución local

Requisitos: Node.js compatible con Angular 20 y npm. El Dockerfile utiliza Node.js 22.

```powershell
git clone git@github.com:Wetech-fundamentos-de-arqui/frontend.git
cd frontend
npm ci
npm start
```

Abrir http://localhost:4200. Las solicitudes `/api/**` se envían al API Gateway en `http://localhost:8080` mediante `proxy.conf.json`. El backend debe estar en ejecución.

Backend: https://github.com/Wetech-fundamentos-de-arqui/backend-microservice

## Ejecución con Docker Compose del backend

Clonar ambos repositorios como carpetas vecinas `frontend` y `backend-microservice`. Desde la carpeta del backend:

```powershell
node scripts/init-local.mjs
$env:FRONTEND_PATH = '../frontend'
docker compose --profile web up --build -d --wait
```

El perfil `web` construye este frontend y lo publica en http://localhost:4200. Nginx sirve Angular, permite recargar sus rutas y reenvía `/api/` a `api-gateway:8080` dentro de la red Docker. `FRONTEND_PATH` selecciona esta copia del frontend en lugar de la ruta de la carpeta ZIP original.

## Compilación y pruebas

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

La compilación se genera en `dist/weride/browser`. Las pruebas usan Jasmine y Karma; la ejecución con `ChromeHeadless` requiere Chrome o Chromium instalado. Si se usa otra ubicación compatible, puede indicarse mediante la variable `CHROME_BIN`.

## Configuración de la API y mapas

Los entornos de desarrollo y producción usan la ruta relativa `/api/v1`. En desarrollo la resuelve el proxy de Angular; en Docker, el proxy de Nginx. Para otro alojamiento debe configurarse un proxy equivalente hacia el Gateway.

La clave de Mapbox se configura directamente en la propiedad `mapboxAccessToken` de estos archivos:

- `src/environments/environment.ts`: desarrollo con `npm start`.
- `src/environments/environment.prod.ts`: compilación de producción y Docker.

El campo `mapboxAccessToken` se entrega vacío (`''`). Después de clonar, pega tu token público propio de Mapbox, con prefijo `pk.`, en ambos archivos antes de ejecutar o compilar la aplicación. El token público se incluye en la aplicación del navegador; configura sus restricciones de dominio en Mapbox. Los tokens privados no se utilizan en el frontend.

La aplicación se compila con `npm run build` o `docker build -t weride-frontend .`. No se requieren archivos de configuración generados ni una carpeta de scripts en este frontend.

El botón de simulación registra una ruta demostrativa y solicita completar el viaje en el backend. El desbloqueo, los recorridos y los pagos de demostración conservan su condición de simulación académica.
