# KH-Payroll Project - AI Assistant Guidelines

---

## Project Overview

**kh-payroll** is a payroll management system built with **Nuxt 4** (Vue 3), designed for managing employee attendance, time tracking, payroll calculations, and company administration.

### Tech Stack

- **Framework**: Nuxt `^4.7.1` (SSR disabled, SPA mode)
- **Frontend**: Vue `^3.5.46`, Vue Router `^5.6.0`
- **UI Library**: `@nuxt/ui` `^4.13.1`
- **Styling**: TailwindCSS `^4.3.5`
- **Backend**: Nitro (Nuxt server engine)
- **Database**: MariaDB / MySQL (via `mysql2` `^3.26.0`)
- **Authentication**: `nuxt-auth-utils` `0.5.29`
- **Validation**: `zod` `^4.6.7`
- **Reports & Media**: `pdfmake` `^0.3.15` (Sarabun fonts), `sharp` `^0.35.6`
- **Hashing**: `blueimp-md5` `^2.19.0`
- **Testing**: `vitest` `^4.1.12`, `@nuxt/test-utils` `4.0.3`
- **Package Manager**: pnpm (`12.13.0`)
- **Language**: TypeScript `^6.0.3`

---

## Project Structure

```
kh-payroll/
├── app/                      # Frontend application code
│   ├── assets/              # CSS and static assets
│   ├── components/          # Vue components
│   │   ├── DBLookup.vue
│   │   ├── DateInput.vue
│   │   ├── MainMenu.vue
│   │   ├── ModalDialog.vue
│   │   ├── MoneyInput.vue
│   │   ├── ReportBox.vue
│   │   ├── ToolbarData.vue
│   │   └── lookup/          # Company.vue, Employee.vue
│   ├── composables/         # Vue composables (6 files)
│   ├── layouts/             # Nuxt layouts
│   ├── middleware/          # Route middleware (auth.global.ts)
│   ├── pages/               # Nuxt pages/routes
│   │   ├── index.vue        # Dashboard/home
│   │   ├── login.vue        # Login page
│   │   ├── company.vue      # Company management
│   │   ├── employee.vue     # Employee management
│   │   ├── user.vue         # User management
│   │   ├── permission.vue   # Permission management
│   │   ├── timeinout.vue    # Time in/out tracking
│   │   ├── timetype.vue     # Time type configuration
│   │   ├── holiday.vue      # Holiday management
│   │   ├── incometype.vue   # Income type configuration
│   │   ├── income.vue       # Period income/deduction entry
│   │   ├── bonus.vue        # Bonus payroll
│   │   ├── payslip.vue      # Payslip reports
│   │   ├── taxdeclare.vue   # Tax declaration reports
│   │   ├── yearincome.vue   # Yearly income/deduction report
│   │   ├── export.vue       # Bank & payroll export
│   │   ├── exporttime.vue   # Attendance & employee migration export
│   │   ├── password.vue     # Password management
│   │   └── [...slug].vue    # Catch-all route
│   ├── plugins/             # Nuxt plugins (2 files)
│   ├── types/               # TypeScript type definitions
│   ├── app.config.ts        # App configuration
│   ├── app.vue              # Root component
│   └── error.vue            # Error page
│
├── server/                   # Backend/API code
│   ├── api/                 # API endpoints
│   │   ├── attendance/      # Attendance CRUD
│   │   ├── bonus/           # Bonus CRUD
│   │   ├── company/         # Company CRUD + list + session
│   │   ├── employee/        # Employee CRUD + active, list, photo
│   │   ├── holiday/         # Holiday CRUD + list
│   │   ├── incometype/      # Income type CRUD
│   │   ├── permission/      # Permission management
│   │   ├── report/          # ServerReport endpoints (index, pdf, tsv)
│   │   ├── salary/          # Salary CRUD + bank export
│   │   ├── timecard/        # Timecard operations
│   │   ├── timetype/        # Time type CRUD
│   │   ├── users/           # User CRUD + lookup + password
│   │   ├── login.post.ts    # Authentication
│   │   ├── lookup.get.ts    # Lookup data
│   │   ├── counter.get.ts   # Counter endpoint
│   │   ├── today.get.ts     # Today's data
│   │   └── kxreport.ts      # Legacy report proxy
│   ├── database/            # Database layer
│   │   ├── pool.ts          # MySQL/MariaDB connection pool
│   │   ├── SqlAttendance.ts
│   │   ├── SqlBonus.ts
│   │   ├── SqlCompany.ts
│   │   ├── SqlEmployee.ts
│   │   ├── SqlEmployeePhoto.ts
│   │   ├── SqlHoliday.ts
│   │   ├── SqlIncomeType.ts
│   │   ├── SqlLogs.ts
│   │   ├── SqlPermission.ts
│   │   ├── SqlSalary.ts
│   │   ├── SqlTimeCard.ts
│   │   ├── SqlTimeType.ts
│   │   └── SqlUsers.ts
│   ├── reports/             # Server-side PDF/TSV reports (pdfmake)
│   │   ├── ServerReport.ts  # Base report class
│   │   ├── ReportRegistry.ts# Report registry (A01-A08)
│   │   └── A01.ts .. A08.ts # Report definitions
│   ├── plugins/             # Server plugins (2 files)
│   └── utils/               # Server utilities (authEventHandler, sessions)
│
├── script/                   # Deployment and utility scripts
│   ├── cert/                # SSL certificates
│   ├── docker/              # Docker configuration
│   ├── nginx/               # Nginx configuration
│   ├── sql/                 # SQL migration & setup scripts
│   ├── deploy.sh            # Deployment script
│   ├── kh-payroll.service   # Systemd service file
│   ├── report.sh            # Report generation script
│   └── serve-bun.sh         # Production server script (Bun)
│
├── shared/                   # Shared code (DateStr, schema, types, utils)
├── test/                     # Test files (5 files)
├── public/                   # Static public files
│   ├── favicon.ico
│   ├── robots.txt
│   ├── report.html
│   ├── fonts/               # Sarabun TTF fonts for pdfmake
│   └── img/
│
├── nuxt.config.ts           # Nuxt configuration
├── tsconfig.json            # TypeScript configuration
├── vitest.config.ts         # Vitest configuration
├── package.json             # Dependencies and scripts
└── .prettierrc.json         # Code formatting rules
```

---

## Key Configuration

### Nuxt Config (`nuxt.config.ts`)

- **SSR**: Disabled (`ssr: false`) - runs as SPA
- **Modules**: @nuxt/ui, nuxt-auth-utils, @nuxt/test-utils
- **Session Storage**: Redis (production) or Memory (development)
- **Session Max Age**: Configurable via `MAX_AGE` env variable (default: 36000s)
- **Idle Limit**: 1/10th of MAX_AGE (default: 3600s)
- **Report Proxy**: `/kxreport/**` proxies to external report server

### Environment Variables

The project uses `.env` file (gitignored) with these expected variables:

- `NODE_ENV`: Environment mode (production/development)
- `MAX_AGE`: Session max age in seconds
- `NUXT_SESSION_PASSWORD`: Session encryption password (min 32 chars)
- `REDIS_URL`: Redis connection URL (optional, falls back to memory)
- `KXREPORT`: Development report server URL
- `KXREPORT_HTTPS`: Production report server URL

### Database

- **Type**: MySQL
- **Connection**: Managed via `server/database/pool.ts`
- **SQL Classes**: Each entity has a dedicated SQL class (e.g., `SqlEmployee.ts`)

---

## API Structure

All API endpoints follow RESTful conventions with file-based routing:

### Pattern

```
server/api/{resource}/index.{method}.ts
```

### Methods

- `index.get.ts` - GET (list/read)
- `index.post.ts` - POST (create)
- `index.put.ts` - PUT (update)
- `index.delete.ts` - DELETE (remove)

### Resources

- **attendance** - Employee attendance records
- **bonus** - Bonus payroll records
- **company** - Company/organization management
- **employee** - Employee information and photos
- **holiday** - Holiday calendar
- **incometype** - Income/payment types
- **permission** - User permissions
- **report** - Server-side PDF & TSV reports (`A01`–`A08`)
- **salary** - Salary calculations and bank export
- **timecard** - Time tracking cards
- **timetype** - Time entry types
- **users** - User accounts

### Special Endpoints

- `POST /api/login` - Authentication
- `GET /api/lookup` - Lookup/reference data
- `GET /api/counter` - Counter/statistics
- `GET /api/today` - Today's summary
- `PUT /api/company/session` - Company session management
- `PUT /api/permission/used` - Permission usage tracking
- `GET /api/users/lookup` - User lookup
- `PUT /api/users/password` - Password change

---

## Frontend Architecture

### Pages

Each page corresponds to a management interface:

- **index.vue** - Dashboard/home page
- **login.vue** - Authentication page
- **company.vue** - Company CRUD interface
- **employee.vue** - Employee CRUD interface
- **user.vue** - User CRUD interface
- **permission.vue** - Permission management
- **timeinout.vue** - Time tracking interface
- **timetype.vue** - Time type configuration
- **holiday.vue** - Holiday calendar management
- **incometype.vue** - Income type configuration
- **income.vue** - Period income/deduction entry
- **bonus.vue** - Bonus payroll interface
- **payslip.vue** - Payslip report interface
- **taxdeclare.vue** - Tax declaration report interface
- **yearincome.vue** - Yearly income/deduction report interface
- **export.vue** - Bank & payroll export interface
- **exporttime.vue** - Attendance & employee migration export interface
- **password.vue** - Password change interface

### Components

Reusable UI components:

- **DBLookup.vue** - Database lookup/autocomplete
- **DateInput.vue** - Date picker component
- **MainMenu.vue** - Main navigation menu
- **ModalDialog.vue** - Modal dialog wrapper
- **MoneyInput.vue** - Currency input field
- **ReportBox.vue** - Server report selector, PDF preview/save, and TSV export
- **ToolbarData.vue** - Data table toolbar

### UI Configuration

Custom @nuxt/ui theme in `app.config.ts`:

- Custom table styling (yellow/blue light theme, sky/gray dark theme)
- Cursor pointer on buttons and table cells
- Full-width inputs by default

---

## Development Guidelines

### Code Style

- **Formatting**: Prettier configured (`.prettierrc.json`)
- **TypeScript**: Strict typing enforced
- **Validation**: Use Zod schemas for data validation
- **Naming**: Use descriptive names, follow Vue/Nuxt conventions

### File Naming Conventions

- **Components**: PascalCase (e.g., `MainMenu.vue`)
- **Pages**: lowercase (e.g., `employee.vue`)
- **API Routes**: `{resource}/index.{method}.ts`
- **Database**: `Sql{Entity}.ts` (e.g., `SqlEmployee.ts`)
- **Types**: Descriptive names in `app/types/`

### Best Practices

1. **Database Operations**
    - Always use the SQL classes in `server/database/`
    - Use connection pooling via `pool.ts`
    - Handle errors gracefully with try-catch

2. **API Endpoints**
    - Validate input with Zod schemas
    - Return consistent response formats
    - Use proper HTTP status codes
    - Handle authentication/authorization

3. **Frontend Components**
    - Use composables for shared logic
    - Keep components focused and reusable
    - Use @nuxt/ui components when possible
    - Follow Vue 3 Composition API patterns

4. **Authentication**
    - Use nuxt-auth-utils for session management
    - Implement middleware for protected routes
    - Handle session expiry gracefully

5. **Testing**
    - Write tests in `test/` directory
    - Use Vitest for unit/integration tests
    - Run tests with `pnpm test`

---

## Common Tasks

### Running the Application

```bash
# Development
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Run production server
pnpm serve
```

### Testing

```bash
# Run tests
pnpm test
```

### Database Migrations

SQL scripts are located in `script/sql/` directory.

### Report Generation

Reports are generated server-side with `pdfmake` (and exported as PDF or TSV):

- Base class & registry: `server/reports/ServerReport.ts`, `server/reports/ReportRegistry.ts`
- Report definitions: `server/reports/A01.ts` – `A08.ts`
- API endpoints: `GET /api/report`, `GET|POST /api/report/pdf`, `POST /api/report/tsv`
- Frontend UI: `app/components/ReportBox.vue`, `app/composables/useReport.ts`
- Legacy report proxy: `/kxreport/**` in `nuxt.config.ts`

---

## Important Notes

### When Making Changes

1. **API Changes**
    - Update corresponding SQL class if database schema changes
    - Update Zod validation schemas
    - Test all CRUD operations
    - Update frontend components if response format changes

2. **Frontend Changes**
    - Maintain responsive design
    - Test dark mode compatibility
    - Ensure accessibility
    - Update types if data structures change

3. **Configuration Changes**
    - Document new environment variables
    - Update `.env.example` if it exists
    - Test in both development and production modes

4. **Database Changes**
    - Create migration scripts in `script/sql/`
    - Update SQL classes
    - Update TypeScript types
    - Test data integrity

### Security Considerations

- Never commit `.env` file
- Use environment variables for sensitive data
- Validate all user input
- Sanitize database queries
- Use HTTPS in production
- Implement proper session management
- Follow principle of least privilege for permissions

### Performance

- Connection pooling is configured for database
- Redis recommended for production sessions
- Static assets served from `public/`
- SPA mode for faster client-side navigation

---

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
    - Check MySQL server is running
    - Verify connection credentials in `.env`
    - Check `server/database/pool.ts` configuration

2. **Session Issues**
    - Verify `NUXT_SESSION_PASSWORD` is set (min 32 chars)
    - Check Redis connection if using Redis storage
    - Clear browser cookies/storage

3. **Build Errors**
    - Run `pnpm install` to ensure dependencies are up to date
    - Check TypeScript errors with `nuxt typecheck`
    - Clear `.nuxt` and `.output` directories

4. **Report Proxy Issues**
    - Verify `KXREPORT` environment variable
    - Check report server is accessible
    - Review `nuxt.config.ts` routeRules

---

## Additional Resources

- [Nuxt 3 Documentation](https://nuxt.com)
- [Vue 3 Documentation](https://vuejs.org)
- [@nuxt/ui Documentation](https://ui.nuxt.com)
- [nuxt-auth-utils](https://github.com/Atinux/nuxt-auth-utils)
- [Zod Documentation](https://zod.dev)

---

## AI Assistant Instructions

When working with this project:

1. **Always check existing patterns** before creating new code
2. **Follow the established file structure** and naming conventions
3. **Use TypeScript** with proper typing
4. **Validate data** using Zod schemas
5. **Test changes** thoroughly before suggesting them
6. **Consider security implications** of any changes
7. **Maintain consistency** with existing code style
8. **Document significant changes** clearly
9. **Ask for clarification** if requirements are unclear
10. **Respect the gitignore** - never suggest committing ignored files

### When Asked to Add Features

1. Identify which layer(s) need changes (database, API, frontend)
2. Create/update SQL class if database changes needed
3. Create/update API endpoints following the pattern
4. Create/update frontend pages/components
5. Add proper validation and error handling
6. Consider authentication/authorization requirements
7. Test the complete flow

### When Debugging

1. Check browser console for frontend errors
2. Check server logs for API errors
3. Verify database connection and queries
4. Check environment variables are set correctly
5. Verify session/authentication state
6. Test API endpoints independently
7. Review recent changes that might have caused the issue

---

**Last Updated**: 2026-12-11
**Project Version**: Based on package.json dependencies
**Nuxt Version**: ^4.7.1

---

## MariadDB 11.x

> บังคับให้ใช้ utf8mb4
> SET NAMES utf8mb4 COLLATE utf8mb4_general_ci

---

## การคำนวณเวลางาน

> การสแกนเวลางานไม่ระบุเข้าหรือออก ใช้ช่วงเวลาสแกนเป็นตัวกำหนด พิจารณาแค่หลักวินาที

- วันทำงาน จันทร์ - เสาร์
- วันหยุด ทุกวันอาทิตย์ หรือวันหยุดประจำปี (13 วัน)
- เวลางานประจำวัน 8:00 - 17:00
- ช่วงเวลาสแกน แยกแยะเข้า/ออกตามช่วงเวลาต่างๆ _ถ้ามีหลายครั้ง ใช้ครั้งสุดท้าย/max_
    - morning เวลาเข้า เช้า 06:00 - 10:00
    - lunch out เวลา พักเที่ยง 11:00 - 13:30 _หลายครั้ง ใช้ครั้งแรก/min_
    - lunch in เวลา กลับเที่ยง 11:30 - 14:00
    - evening เวลาออก เย็น 16:00 - 18:00
    - night เวลาออก ค่ำ 19:00 - 24:00
    - early เวลาออก ข้ามวัน 00:00 - 06:00 ใช้วันที่เมื่อวาน
- หักเวลาพักเที่ยง 1 ชั่วโมง บังคับสแกนเที่ยง ไม่ว่าจะพักหรือไม่
    > มีพักเที่ยง 2 รอบ 11:00 และ 12:00
    - ไม่สแกนเที่ยง - หักเพิ่ม 4 ชั่วโมง
    - สแกนเที่ยงไม่ครบ - หักเพิ่ม 2 ชั่วโมง
    - สแกนออกเข้าเที่ยงเกิน - หักเพิ่มตามนาทีสาย
- เวลา OT คิดเมื่อ เข้าเช้าและมีเวลาออก ข้ามวัน หรือค่ำ
    - หักช่วงพักเลิกงาน 1 ชั่วโมง เริ่มหลัง 19:00
    - เวลา OT ที่คำนวณได้ อาจจะจ่าย OT หรือไม่ขึ้นอยู่กับผู้อนุมัติ

### <span style="color:green">1 กรณีเต็มวัน</span> (มีเวลาเข้างาน และ มีเวลาออกงาน)

> คำนวณเวลางาน เวลาสาย และ OT

- เงื่อนไข มีเวลาเข้าตอนเช้า และ (มีเวลาออกเย็น หรือ ค่ำ หรือ ข้ามวัน)
- (morning is not null and not (evening is null and night is null and early is null))

### <span style="color:yellow">2 กรณีครึ่งวัน</span> (มีแค่เวลาเข้า หรือ มีแค่เวลาออก) และ มีเวลาพักเที่ยง

> ตรวจสอบการลา ครึ่งวัน จากข้อมูลใบลาประเภทต่างๆ

- เงื่อนไข มีการสแกนช่วงเที่ยง และ (มีเวลาเข้าตอนเช้า หรือ-xor (มีเวลาออกเย็น หรือ ค่ำ หรือ ข้ามวัน))
- (lunch_out is not null or lunch_in is not null) and
  (morning is not null xor not (evening is null and night is null and early is null))
- ใช้ xor เพื่อตัดกรณีที่ (ไม่เช้า และ ไม่มีออกงาน)

### <span style="color:red">3 กรณีอื่นๆ</span> (ไม่นับวันเวลาทำงาน)

> ตรวจสอบการลาเต็มวันทุกประเภท หรือไม่ก็นับว่าเป็นการขาดงาน

- เงื่อนไข นอกเหนือจากแบบเต็มวัน หรือ ครึ่งวัน บันทึกสถานะเป็นขาดงาน
- เช็คข้อมูลการลา ถ้ามี บันทึกประเภทการลา

### การแก้ไขปรับปรุง เวลางานจากเจ้าหน้าที่

> เจ้าหน้าที่ สามารถแก้ไขวันเวลาในตาราง `attendance`

- ข้อมูลเวลาสแกนจะถูกย้ายไปยังตาราง `attendance`
- มีการประมวลผลเวลางานจากตาราง `attendance`
- มี event ประจำวันที่ย้ายเวลาและทำการประมวลผลเวลางาน อัตโนมัติทุกวัน
- เมื่อมีการแก้ไขโดยเจ้าหน้าที่ ต้องเรียกประมวลผลเวลางานเฉพาะกิจทุกครั้ง

## รายงานเวลางาน แยกบริษัท

### รายงานตรวจสอบประจำวัน

### รายงานตรวจสอบรายบุคคล

### รายงานสรุปประจำเดือน

### รายงานวิเคราะห์พนักงาน

### รายงานวิเคราะห์บริษัท

## Database Project Structure

```
./script
  ├── init-db.sh             # Initialize Database
  ├── restore.sh             # Restore Database
  ├── backup.sh              # Backup Database
  └── sql/                   # SQL Scripts
      ├── 01-dbuser.sql      # Create Database & User
      ├── 02-main.sql        # Main Schema
      ├── 03-payroll.sql     # Payroll Tables
      ├── 04-views.sql       # Views
      ├── 05-procedure.sql   # Stored Procedures
      ├── 06-photos.sql      # Employee Photo Table
      ├── 08-sync-data.sql   # Sync Data
      └── 10-clean.sql       # Cleanup Script
```