# OdontoDesk - Sistema Dental

Sistema completo de gestión dental desarrollado con Next.js 14, TypeScript, Prisma y PostgreSQL.

## 🚀 Características

- **Dashboard administrativo** completo
- **Gestión de pacientes** con historial clínico
- **Agenda y citas** con calendario interactivo
- **Expedientes médicos** detallados
- **Sistema de pagos** y facturación
- **Cotizaciones** y presupuestos
- **Lista de espera** para pacientes
- **Portal del paciente** con acceso seguro
- **Estadísticas** y reportes
- **API REST** completa
- **Autenticación** con NextAuth.js

## 🛠️ Tecnologías

- **Frontend:** Next.js 14, React 18, TypeScript
- **Backend:** Next.js API Routes
- **Base de datos:** PostgreSQL con Prisma ORM
- **Autenticación:** NextAuth.js
- **UI:** Tailwind CSS (estilos personalizados)
- **PDF:** jsPDF para generación de documentos
- **Excel:** XLSX para exportación de datos

## 📋 Requisitos del Sistema

### Requisitos Mínimos
- **Node.js:** v18.0.0 o superior
- **npm:** v9.0.0 o superior
- **PostgreSQL:** v13.0 o superior
- **Git:** v2.30.0 o superior

### Variables de Entorno

Crear un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
# Base de datos
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/sistema_dental"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="tu-secreto-muy-seguro-aqui"

# JWT Secret (opcional, si usas JWT personalizado)
JWT_SECRET="tu-jwt-secret-aqui"
```

### Archivo .env.example

Se incluye un archivo `.env.example` como referencia con todas las variables necesarias.

## 🚀 Instalación y Configuración

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/mleyva4al/ondonto-desk.git
   cd ondonto-desk
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar la base de datos:**
   - Crear una base de datos PostgreSQL
   - Copiar `.env.example` a `.env.local`
   - Configurar las variables de entorno

4. **Ejecutar migraciones:**
   ```bash
   npx prisma migrate dev
   ```

5. **Poblar datos de prueba (opcional):**
   ```bash
   npm run db:seed
   ```

6. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

7. **Acceder a la aplicación:**
   - Abrir [http://localhost:3000](http://localhost:3000)
   - Credenciales de prueba:
     - **Admin:** admin@dental.com / admin123
     - **Dentista:** carlos@dental.com / dental123
     - **Recepcionista:** ana@dental.com / recep123

## 📁 Estructura del Proyecto

```
ondonto-desk/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── dashboard/         # Dashboard principal
│   ├── pacientes/         # Gestión de pacientes
│   ├── agenda/            # Sistema de citas
│   └── ...
├── components/            # Componentes React reutilizables
├── lib/                   # Utilidades y configuración
├── prisma/                # Schema y migraciones de BD
├── types/                 # Definiciones TypeScript
└── ...
```

## 🧪 Scripts Disponibles

- `npm run dev` - Inicia servidor de desarrollo
- `npm run build` - Construye para producción
- `npm run start` - Inicia servidor de producción
- `npm run lint` - Ejecuta ESLint
- `npm run db:seed` - Pobla datos de prueba

## 🔧 Desarrollo

### Convenciones de Código
- TypeScript estricto
- ESLint configurado
- Prettier para formato
- Commits en español

### Base de Datos
- Usa Prisma Studio para inspeccionar datos: `npx prisma studio`
- Las migraciones se generan automáticamente con `npx prisma migrate dev`

## 📊 Funcionalidades Principales

### 👥 Gestión de Usuarios
- Tres roles: Admin, Dentista, Recepcionista
- Control de permisos por rol
- Autenticación segura

### 🏥 Gestión de Pacientes
- Registro completo de datos personales
- Historial médico
- Odontograma digital
- Portal del paciente

### 📅 Sistema de Citas
- Calendario interactivo
- Bloqueo de horarios
- Recordatorios automáticos
- Estados de citas

### 💰 Sistema de Pagos
- Facturación automática
- Seguimiento de pagos
- Abonos y saldos pendientes
- Reportes financieros

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 📞 Soporte

Para soporte técnico o preguntas, por favor contactar al equipo de desarrollo.
