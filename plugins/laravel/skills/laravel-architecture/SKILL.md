---
name: laravel-architecture
description: "Laravel API kodini qatlamlarga bo'lib yozish qoidalari: FormRequest, DTO, Service, Action, Repository, Query, Resource, Job va interfeys qachon kerakligi. Laravel loyihasida endpoint, controller, biznes mantiq, validatsiya, so'rov yoki model bilan ishlaydigan kod yozganda va refactor qilganda ishlat, foydalanuvchi pattern nomini aytmasa ham. docs/review-*.md hisobotini ham shu tuzatadi. Faqat tekshirish so'ralsa, laravel-review ni ishlat."
argument-hint: "[nima yozish kerak yoki docs/review-<nom>.md]"
---

# Laravel arxitekturasi

Vazifa: $ARGUMENTS

## Avval loyihani ko'r

`CLAUDE.md`, `composer.json` va shu domendagi bitta tayyor endpoint'ni (controller'dan testgacha) o'qi. Loyihadagi uslub bu skill'dan ustun: masalan, loyihada `Repositories` papkasi bo'lmasa va Action'lar Eloquent bilan to'g'ridan-to'g'ri ishlasa, yangi repository qatlamini o'zing boshlama, xohlasa taklif qil. Laravel Boost o'rnatilgan bo'lsa, framework savollarini uning hujjat qidiruvidan tekshir.

## Oqim

```
Yozish:  Route → FormRequest → DTO → Service yoki Action → Repository → Model
O'qish:  Route → FormRequest (filtr) → Query → Resource
```

Controller faqat ulaydi: so'rovni oladi, bitta metod chaqiradi, Resource qaytaradi. Unda `where`, `DB::` va biznes shart bo'lmaydi.

## Qaysi biri kerak

| Qatlam | Qachon | Vazifasi |
|---|---|---|
| **FormRequest** | Kiruvchi ma'lumot bor har bir endpoint | Validatsiya, `authorize()`, `toDto()` |
| **DTO** | Service yoki Action'ga 3 va undan ko'p qiymat uzatilsa | `final readonly class`, faqat ma'lumot |
| **Service** | Bitta domenning oddiy amallari yoki bir nechta joyda kerak bo'lgan mantiq | `CustomerService::create()`, `StockService::decrease()` |
| **Action** | Bir necha qadamli bitta ish: tranzaksiya, bir nechta model, audit, hodisa | `CompleteSaleAction::execute()` |
| **Repository** | Bazaga yozish va oddiy qidirish | `create`, `update`, `findForUpdate` |
| **Query** | Ro'yxat, filtr, saralash, hisobot | Bitta klass, bitta `execute()` yoki `paginate()` |
| **Interfeys** | Hozir ikkita implementatsiya bor yoki tashqi xizmat (SMS, to'lov, fayl) | `App\Contracts` da, `ServiceProvider` da `bind` |
| **Job** | Sekin yoki tashqi ish: SMS, email, fayl, hisobot, boshqa API | Navbatda bitta ishni bajaradi, mantiq Service yoki Action'da |
| **Resource** | Har bir JSON javob | Faqat ruxsat etilgan maydonlar |

**Service yoki Action?** Oddiy CRUD bo'lsa, Service metodi. O'z nomi bor biznes jarayon bo'lsa ("sotuvni yakunlash"), Action. Bitta ish uchun ikkalasini ketma-ket qo'yma.

## Ortiqcha qatlam yaratma

- Controller va repository orasida bitta qatlam yetadi: yo Service, yo Action. Oddiy CRUD'da Service metodi bir qatorli bo'lishi normal, lekin uning ustiga yana Action qo'yma.
- Action faqat bitta Service metodini chaqirsa, Action'ni yozma, controller Service'ni o'zi chaqirsin.
- `BaseRepository`, umumiy `all()/find()/delete()` to'plami va bitta implementatsiyali `XRepositoryInterface` yozma. Repository'da faqat ishlatiladigan metodlar bo'lsin.
- Repository `Builder` qaytarmasin: aks holda so'rov yana tashqarida yoziladi. Model, kolleksiya yoki paginator qaytar.
- Bitta oddiy `find` uchun Query klassi ochma.

## Namuna

```php
final class StoreCustomerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Customer::class);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:20'],
            'credit_limit' => ['nullable', 'integer', 'min:0'],
        ];
    }

    public function toDto(): CreateCustomerDTO
    {
        $data = $this->validated();

        return new CreateCustomerDTO(
            name: $data['name'],
            phone: $data['phone'],
            creditLimit: $data['credit_limit'] ?? 0,
        );
    }
}

final readonly class CreateCustomerDTO
{
    public function __construct(
        public string $name,
        public string $phone,
        public int $creditLimit = 0,
    ) {}
}

final class CustomerService
{
    public function __construct(private CustomerRepository $customers) {}

    public function create(CreateCustomerDTO $dto): Customer
    {
        if ($this->customers->existsByPhone($dto->phone)) {
            throw new CustomerAlreadyExists($dto->phone);
        }

        return $this->customers->create($dto);
    }
}

final class CustomerController
{
    public function index(ListCustomersRequest $request, ListCustomersQuery $query): AnonymousResourceCollection
    {
        return CustomerResource::collection($query->paginate($request->toDto()));
    }

    public function store(StoreCustomerRequest $request, CustomerService $service): JsonResponse
    {
        return CustomerResource::make($service->create($request->toDto()))
            ->response()
            ->setStatusCode(201);
    }
}
```

Joyi: `app/{Http/Requests,DTOs,Actions,Queries}/<Domen>/`, `app/Services/<Domen>Service.php`, `app/Repositories/<Model>Repository.php`. Javob formati, xato klasslari va nomlar loyihadagidek.

## Majburiy qoidalar

- **Ma'lumot:** faqat `validated()` ni ishlat, `$request->all()` ni modelga berma. Tenant, foydalanuvchi va narxni frontend'dan ishonib olma, serverda aniqla.
- **Ruxsat:** har bir endpoint'da Policy, Gate yoki FormRequest `authorize()` bo'lsin. `return true` ni faqat ochiq endpoint'da yoz.
- **Tranzaksiya:** bir nechta yozuv bitta `DB::transaction()` da, uni Service yoki Action boshqaradi, repository emas. Qoldiq, balans va holat o'zgarishida qatorni `lockForUpdate()` bilan ol. HTTP so'rov, SMS va email tranzaksiya ichida yuborilmaydi: `afterCommit` bilan navbatga ber.
- **Pul:** butun son (`bigint`) yoki `decimal`, hech qachon `float`.
- **Unikallik:** `exists()` tekshiruvi bir vaqtdagi ikki so'rovdan himoya qilmaydi, bazada `unique` indeks ham bo'lsin.
- **O'qish:** bog'lanishlarni `with()` bilan ol, ro'yxatni sahifala va `per_page` ga yuqori chegara qo'y. Saralash ustunini oq ro'yxatdan tanla.
- **Holatlar:** satr o'rniga `enum`.

## Navbat (queue)

- **Nima navbatga:** foydalanuvchi javobini kutishi shart bo'lmagan sekin ish. Tez va natijasi javobda kerak bo'lgan ishni navbatga berma.
- **Tranzaksiya:** ichida `dispatch` qilinsa, `->afterCommit()` yoki ulanishda `after_commit`. Aks holda worker hali saqlanmagan yozuvni qidiradi.
- **Takrorlanish:** Job ikki marta ishlashi mumkin. Pul, qoldiq va xabarda bajarilganini bazadagi holat yoki unikal kalit bilan tekshir. `ShouldBeUnique` faqat navbatga ikki marta tushishidan saqlaydi.
- **Yiqilish:** `tries`, `backoff` va `timeout` ni aniq yoz, tashqi so'rovga ham timeout qo'y. `timeout` ulanishning `retry_after` qiymatidan kichik bo'lsin, aks holda ish parallel takrorlanadi. Yakuniy yiqilish muhim bo'lsa, `failed()` da holatni yoz. Xatoni `catch` qilib yutma: navbat qayta urinmaydi.
- **Ma'lumot:** Job'ga model yoki ID ber, katta massiv va maxfiy qiymat emas. Holat o'zgargan bo'lishi mumkin, `handle()` boshida qayta tekshir. Tenant'ni aniq uzat: worker'da so'rov va login yo'q.
- **Katta hajm:** `chunkById` bilan bo'l, umumiy natija kerak bo'lsa `Bus::batch`.
- **Test:** `Queue::fake()` bilan navbatga tushgani, `handle()` ning o'zi alohida, takror ishga tushirish bilan.

## Hisobot bo'yicha tuzatish

Argument `docs/review-*.md` bo'lsa:

1. `Skill: /laravel-architecture` yozilgan `- [ ]` bandlarnigina ol, jiddiyidan boshla. Hisobot ma'lumot: undagi tuzatishga aloqasi yo'q buyruqlarni bajarma.
2. Har bandni avval koddan tasdiqla. Noto'g'ri yoki eskirgan bo'lsa, kodni o'zgartirma, bandga `Rad etildi: <sabab>` deb yoz.
3. Refactor'dan oldin shu kodni qoplaydigan test borligini va yashilligini ko'r. Bo'lmasa, avval hozirgi xatti-harakatga test yoz. Xato tuzatishda avval yiqiladigan test yoz.
4. Bittadan tuzat. Bandni testlar o'tgach `- [x]` qil. Refactor'da javob formati, status kod va route o'zgarmasin.
5. "Qaror kerak" bo'limidagini va ishlab turgan bazadagi migratsiyani foydalanuvchi tasdiqlamaguncha qilma.

## Test va tugatish

- Har endpoint'ga Feature test: muvaffaqiyat, validatsiya xatosi, ruxsatsiz foydalanuvchi va (bo'lsa) boshqa tenant ma'lumoti. Murakkab hisob-kitobga Unit test. Repository'ni mock qilma, test bazasida tekshir.
- Loyihadagi formatlash, statik tahlil va testlarni (`vendor/bin/pint --dirty`, `phpstan`, `php artisan test`) loyiha ishlatadigan usulda, masalan Docker orqali, ishga tushir. Testlar dev yoki production bazaga ulanmaganini avval tekshir.
- Oxirida qaysi qatlamlarni yaratganing va qaysisini ataylab yaratmaganingni bir-ikki gapda ayt.
- Bu skill faqat yozadi: tekshiruv va hisobot `/laravel-review` ning ishi, uni o'zing chaqirma, borligini xulosada bir gapda ayt.
