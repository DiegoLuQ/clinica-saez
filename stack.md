# Arquitectura del proyecto web

## Plataforma de despliegue

El proyecto se desarrollará y desplegará en **Business Web Hosting de Hostinger**.

La aplicación debe configurarse como una aplicación **Node.js**, ya que tendrá lógica de backend, endpoints para el CRUD y conexión con una base de datos MySQL.

No se debe tratar como un sitio estático si utiliza API Routes, Route Handlers, Server Actions, SSR o cualquier otra funcionalidad de servidor.

## Stack propuesto

### Frontend

El frontend será responsable de la interfaz de usuario, los formularios, las tablas y la interacción con el usuario.

Lenguajes y tecnologías permitidas:

- **HTML5** para la estructura semántica.
- **CSS3** para estilos, diseño responsive y presentación visual.
- **JavaScript** o **TypeScript** para la lógica del frontend.
- **React** para construir componentes reutilizables.
- **Next.js** como framework principal recomendado para frontend y funcionalidades full-stack.

La opción recomendada es:

```text
Next.js + TypeScript
```

También se pueden utilizar Vue, Nuxt, Angular, Svelte, SvelteKit, Astro o Vite si el diseño técnico lo requiere.

### Backend

El backend será responsable de la lógica de negocio, autenticación, autorización, validación, endpoints del CRUD y conexión con MySQL.

Lenguajes y tecnologías permitidas:

- **Node.js** como runtime del servidor.
- **JavaScript** o **TypeScript** para la lógica del backend.
- **Next.js Route Handlers o API Routes** para crear endpoints dentro del mismo proyecto.
- **Express** para una API independiente.
- **NestJS** para una arquitectura backend modular y escalable.
- **Fastify** como alternativa de alto rendimiento.
- **Prisma** como ORM recomendado para trabajar con MySQL.

La opción recomendada para este proyecto es:

```text
Node.js + Next.js + TypeScript + Prisma
```

## Base de datos

Se utilizará **MySQL** en Business Web Hosting.

La conexión debe realizarse mediante variables de entorno y nunca con las credenciales escritas directamente en el código fuente.

Ejemplo:

```env
DATABASE_URL="mysql://usuario:password@host:3306/base_de_datos"
```

El archivo `.env` no debe subirse al repositorio ni publicarse en el servidor como un archivo accesible públicamente.

## Funcionalidad CRUD

El sistema debe permitir, según el módulo correspondiente:

- Crear registros.
- Consultar registros.
- Actualizar registros.
- Eliminar registros.
- Buscar y filtrar información.
- Validar datos antes de guardarlos.
- Mostrar mensajes de éxito y error.
- Controlar permisos según el usuario o rol.

Las consultas a MySQL deben utilizar Prisma o consultas parametrizadas para evitar SQL Injection.

## Protección de formularios y seguridad

Todos los formularios y endpoints deben incluir:

- Validación en el frontend y en el backend.
- Sanitización de entradas.
- Protección contra SQL Injection mediante Prisma o consultas parametrizadas.
- Protección CSRF cuando corresponda.
- Rate limiting para evitar abuso de endpoints.
- Autenticación segura.
- Autorización por roles y permisos.
- Contraseñas protegidas con `bcrypt` o `argon2`.
- Mensajes de error que no expongan información sensible.
- Validación estricta de archivos si se permite subir imágenes o documentos.
- Variables de entorno para contraseñas, tokens y claves privadas.
- HTTPS para todas las comunicaciones.

## Despliegue

El proyecto debe poder desplegarse desde un repositorio GitHub o mediante archivos del proyecto.

La configuración de despliegue debe definir correctamente:

- Versión de Node.js.
- Gestor de paquetes utilizado.
- Comando de instalación.
- Comando de build.
- Directorio raíz.
- Directorio de salida, cuando corresponda.
- Archivo de entrada, si la configuración lo requiere.
- Variables de entorno de producción.

Ejemplo de comandos habituales:

```bash
npm install
npm run build
npm start
```

Los comandos definitivos deben ajustarse al framework utilizado y al contenido de `package.json`.

## Decisión técnica inicial

La arquitectura base será:

```text
Business Web Hosting
        ↓
Next.js + TypeScript
        ↓
Route Handlers o API Routes
        ↓
Prisma
        ↓
MySQL
```

Esta arquitectura permite desarrollar el frontend, el backend y el CRUD dentro de un mismo proyecto, manteniendo una estructura adecuada para desplegarlo como aplicación Node.js en Business Web Hosting.

## Regla para el agente de desarrollo

Antes de implementar funcionalidades, el agente debe respetar esta plataforma y arquitectura. No debe cambiar el proyecto a un sitio estático ni eliminar la capa Node.js, la API, Prisma o la conexión MySQL si el CRUD depende de ellas.