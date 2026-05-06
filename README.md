# Clofer Tunnel Manager

Clofer Tunnel Manager es una app de escritorio hecha con Tauri, Rust y React para administrar túneles de Cloudflare Access desde una interfaz visual.

Permite crear varios perfiles, elegir el servicio, definir el hostname de Cloudflare Access, asignar un puerto local e iniciar o detener túneles individualmente o todos a la vez.

## Funciones

- Perfiles con nombre, hostname, servicio y puerto local.
- Servicios predefinidos: RDP, SSH, TCP, SMB, HTTP y HTTPS.
- Modo personalizado para usar cualquier servicio compatible con `cloudflared access`.
- URL local personalizada, por ejemplo `tcp://localhost:5432`.
- Detección de `cloudflared` instalado.
- Enlace directo a la página oficial de descarga si falta `cloudflared`.
- App instalable para macOS y preparada para Windows.
- UI con identidad Clofer y paleta propia.

## Requisitos

- Node.js
- Rust
- Tauri CLI
- `cloudflared`

Instalar `cloudflared`:

```bash
brew install cloudflare/cloudflare/cloudflared
```

En Windows:

```powershell
winget install --id Cloudflare.cloudflared
```

Página oficial:

https://developers.cloudflare.com/tunnel/downloads/

## Desarrollo

Instalar dependencias:

```bash
npm install
```

Ejecutar la app en modo desarrollo:

```bash
npm run tauri dev
```

Compilar frontend:

```bash
npm run build
```

Validar backend Rust:

```bash
cd src-tauri
cargo check
```

## Crear instalador

Desde la raíz del proyecto:

```bash
npm run tauri build
```

En macOS genera:

- `.app`
- `.dmg`

En Windows debe ejecutarse el build desde una máquina Windows para generar el instalador correspondiente.

## Uso

1. Abre la app.
2. Crea un perfil.
3. Elige el servicio.
4. Escribe el hostname configurado en Cloudflare Access.
5. Define el puerto local.
6. Presiona `Iniciar`.

La app ejecuta internamente algo equivalente a:

```bash
cloudflared access <servicio> --hostname <hostname> --url <servicio>://localhost:<puerto>
```

## Servicio Personalizado

Si necesitas un servicio no listado, selecciona `Personalizado`.

Ejemplo para PostgreSQL sobre TCP:

```text
Servicio cloudflared: tcp
URL local completa: tcp://localhost:5432
```

La app ejecutará:

```bash
cloudflared access tcp --hostname <hostname> --url tcp://localhost:5432
```

## Estructura

Frontend:

- `src/components`: componentes visuales.
- `src/hooks`: lógica de perfiles, túneles, formulario y cloudflared.
- `src/assets`: logo y marca Clofer.
- `src/constants`: paleta y constantes.

Backend:

- `src-tauri/src/models.rs`: tipos compartidos.
- `src-tauri/src/state.rs`: estado de procesos.
- `src-tauri/src/profiles.rs`: guardar, cargar y validar perfiles.
- `src-tauri/src/cloudflared.rs`: detección y descarga de cloudflared.
- `src-tauri/src/tunnels.rs`: inicio, parada y estado de túneles.
- `src-tauri/src/commands.rs`: comandos expuestos a React.

