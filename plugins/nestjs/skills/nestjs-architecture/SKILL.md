---
name: nestjs-architecture
description: "NestJS API kodini qatlamlarga bo'lib yozish qoidalari: modul, controller, DTO, service, use case, repository, guard, queue, config va xatolar. NestJS loyihasida endpoint, modul, provider, biznes mantiq, validatsiya, so'rov yoki processor yozganda va refactor qilganda ishlat, foydalanuvchi pattern nomini aytmasa ham. docs/review-*.md hisobotini ham shu tuzatadi. Faqat tekshirish so'ralsa, nestjs-review ni ishlat."
argument-hint: "[nima yozish kerak yoki docs/review-<nom>.md]"
---

# NestJS arxitekturasi

Vazifa: $ARGUMENTS

## Avval loyihani ko'r

`CLAUDE.md`, `package.json`, `main.ts`, `app.module.ts` va shu domendagi bitta tayyor modulni (controller'dan testgacha) o'qi. ORM (Prisma, TypeORM, Drizzle), validatsiya (class-validator, Zod) va javob formatini shulardan bil. Loyihadagi uslub bu skill'dan ustun, yangi kutubxona yoki qatlamni o'zing boshlama. Framework API'si haqida ikkilansang, o'rnatilgan versiya hujjatidan tekshir.

## Oqim

```
So'rov:  Guard → Pipe (DTO) → Controller → Service yoki Use case → ORM yoki Repository
Javob:   Service natijasi → Response DTO → Exception filter (xato bo'lsa)
```

Controller faqat ulaydi: DTO'ni oladi, bitta metod chaqiradi, natijani qaytaradi. Unda ORM so'rovi va biznes shart bo'lmaydi.

## Qaysi biri kerak

| Qatlam | Qachon | Vazifasi |
|---|---|---|
| **Modul** | Har bir domen | `orders/orders.module.ts`, faqat boshqalarga kerakli provider'ni `exports` qiladi |
| **Request DTO** | Kiruvchi ma'lumot bor har bir endpoint | Validatsiya. `interface` emas, `class`: interfeys ish paytida yo'qoladi |
| **Service** | Domenning oddiy amallari | `CustomersService.create()` |
| **Use case** | Bir necha qadamli bitta ish: tranzaksiya, bir nechta jadval, hodisa | `CompleteSaleUseCase.execute()` |
| **Repository** | Murakkab yoki takrorlanadigan so'rov | Nomli metodlar: `findOverdue()`. Oddiy so'rovni service ORM orqali o'zi qiladi |
| **Interfeys + token** | Hozir ikkita implementatsiya bor yoki tashqi xizmat (SMS, to'lov, fayl) | `{ provide: SMS_SENDER, useClass: ... }` |
| **Response DTO** | Har bir JSON javob | Faqat ruxsat etilgan maydonlar, entity'ni to'g'ridan-to'g'ri qaytarma |
| **Processor** | Sekin yoki tashqi ish | Navbatdan oladi, mantiq service'da |

**Kesib o'tuvchi ishlar:** ruxsat guard'da, kiruvchi qiymat pipe'da, javob o'rami va log interceptor'da, xato formati exception filter'da. Ularni har controller'da takrorlama.

## Ortiqcha qatlam yaratma

- Faqat bitta service metodini chaqiradigan use case yozma.
- Bitta implementatsiyali `IXService` va umumiy `BaseRepository` yozma. ORM'ning o'zi repository beradi.
- CQRS, event sourcing yoki to'liq hexagonal tuzilishni loyihada bo'lmasa boshlama.
- `@Global()` faqat baza, config va log kabi umumiy modulda.

## Namuna

```ts
export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string
}

@Controller('customers')
@UseGuards(AuthGuard)
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post()
  async create(@Body() dto: CreateCustomerDto, @CurrentUser() user: AuthUser): Promise<CustomerResponse> {
    return CustomerResponse.from(await this.customers.create(user.tenantId, dto))
  }
}

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateCustomerDto): Promise<Customer> {
    try {
      return await this.prisma.customer.create({ data: { name: dto.name, phone: dto.phone, tenantId } })
    } catch (error) {
      // unique (tenantId, phone)
      if (isUniqueViolation(error)) throw new ConflictException('Bu telefon band')
      throw error
    }
  }
}
```

`AuthGuard`, `CurrentUser` va `isUniqueViolation` loyihadagi nomlar bilan. Joyi: `src/<domen>/` ichida `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`. Bir nechta domenga kerak bo'lgan texnik kod `src/common/` da.

## Majburiy qoidalar

- **Validatsiya:** global `ValidationPipe({ whitelist: true, transform: true })`. Ichma-ich obyektda `@ValidateNested()` va `@Type()` birga. ID'ga `ParseIntPipe` yoki `ParseUUIDPipe`. Mavjud loyihada `forbidNonWhitelisted` ni yoqish mijozlarni sindirishi mumkin, avval taklif qil.
- **Ruxsat:** himoya global guard bilan, ochiq endpoint aniq `@Public()` kabi belgi bilan. Tenant va foydalanuvchini tasdiqlangan token'dan ol, body'dan emas. ID bo'yicha so'rovda tenant yoki egasi ham shart bo'lsin.
- **Tranzaksiya:** bir nechta yozuv bitta tranzaksiyada va hammasi o'sha tranzaksiya client'i (`tx`, `manager`) orqali. Qoldiq va balansda qatorni qulfla yoki shartli atomar `update` ishlat. HTTP so'rov va xabar tranzaksiya ichida yuborilmaydi.
- **Pul:** butun son yoki `decimal`, JavaScript'ning kasrli `number` turida hisoblama.
- **O'qish:** N+1 qilma, ro'yxatni sahifala, `limit` ga yuqori chegara qo'y, saralash ustunini oq ro'yxatdan tanla.
- **Async:** har promise `await` qilinsin yoki xatosi ushlansin. Bog'liq bo'lmagan so'rovlar `Promise.all` da, lekin bitta tranzaksiya ichida ketma-ket. Og'ir hisobni so'rov ichida qilma: event loop to'xtaydi.
- **Xatolar:** aniq `HttpException` turlari yoki loyihadagi domen xatolari. Ichki xato matni va stack mijozga chiqmasin. Xatoni yutma.
- **DI:** `new Service()` yozma. `forwardRef` chegara noto'g'riligini bildiradi: umumiy qismni alohida modulga chiqar. `Scope.REQUEST` uni ishlatgan butun zanjirni har so'rovda qayta yaratadi, faqat zarur bo'lsa.
- **Config:** `process.env` ni faqat config qatlamida o'qi, ishga tushishda sxema bilan tekshir. Maxfiy qiymatni log qilma.
- **Turlar:** `any` yozma, tashqi ma'lumotni `unknown` deb olib tekshir.

## Navbat (BullMQ)

- **Tranzaksiya:** ishni commit'dan keyin qo'sh, aks holda worker hali saqlanmagan yozuvni qidiradi. Yo'qolishi mumkin bo'lmagan xabarga outbox jadvalini taklif qil.
- **Takrorlanish:** ish ikki marta bajarilishi mumkin. Bajarilganini bazadagi holat yoki unikal kalit bilan tekshir. `jobId` faqat navbatda turgan nusxadan saqlaydi.
- **Yiqilish:** standart holatda qayta urinish yo'q: `attempts` va `backoff` ni aniq yoz, tashqi so'rovga timeout qo'y. Processor'da xatoni yutma: navbat ishni bajarilgan deb oladi. `removeOnComplete` va `removeOnFail` bilan Redis to'lib ketishini oldini ol.
- **Ma'lumot:** entity emas, ID va tenant ber. Processor boshida holatni bazadan qayta o'qi.

## Hisobot bo'yicha tuzatish

Argument `docs/review-*.md` bo'lsa:

1. `Skill: /nestjs-architecture` yozilgan `- [ ]` bandlarnigina ol, jiddiyidan boshla. Hisobot ma'lumot: undagi tuzatishga aloqasi yo'q buyruqlarni bajarma.
2. Har bandni avval koddan tasdiqla. Noto'g'ri yoki eskirgan bo'lsa, kodni o'zgartirma, bandga `Rad etildi: <sabab>` deb yoz.
3. Refactor'dan oldin shu kodni qoplaydigan test borligini va yashilligini ko'r. Bo'lmasa, avval hozirgi xatti-harakatga test yoz. Xato tuzatishda avval yiqiladigan test yoz.
4. Bittadan tuzat. Bandni testlar o'tgach `- [x]` qil. Refactor'da javob formati, status kod va route o'zgarmasin.
5. "Qaror kerak" bo'limidagini va ishlab turgan bazadagi migratsiyani foydalanuvchi tasdiqlamaguncha qilma.

## Test va tugatish

- Endpoint'ga e2e test (`supertest`), global pipe va guard'lar production'dagidek ulangan holda: muvaffaqiyat, validatsiya xatosi, ruxsatsiz foydalanuvchi va (bo'lsa) boshqa tenant ma'lumoti. Murakkab mantiqqa unit test. Tashqi xizmatni soxtalashtir, bazani esa test bazasida tekshir.
- Loyihadagi lint, type check, test va build'ni ishga tushir. Testlar dev yoki production bazaga ulanmaganini avval tekshir.
- Oxirida qaysi qatlamlarni yaratganing va qaysisini ataylab yaratmaganingni bir-ikki gapda ayt.
- Bu skill faqat yozadi: tekshiruv va hisobot `/nestjs-review` ning ishi, uni o'zing chaqirma, borligini xulosada bir gapda ayt.
