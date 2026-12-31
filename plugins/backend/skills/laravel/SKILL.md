---
name: laravel
description: "Laravel API kodini qatlamlarga bo'lib yozish qoidalari: FormRequest, DTO, Service, Action, Repository, Query, Resource va interfeys qachon kerakligi. Laravel loyihasida endpoint, controller, biznes mantiq, validatsiya, so'rov yoki model bilan ishlaydigan kod yozganda va refactor qilganda ishlat, foydalanuvchi pattern nomini aytmasa ham. /laravel bilan ham chaqiriladi."
argument-hint: "[nima yozish kerak]"
---

# Laravel qatlamlari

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

## Test va tugatish

- Har endpoint'ga Feature test: muvaffaqiyat, validatsiya xatosi, ruxsatsiz foydalanuvchi va (bo'lsa) boshqa tenant ma'lumoti. Murakkab hisob-kitobga Unit test. Repository'ni mock qilma, test bazasida tekshir.
- Loyihadagi formatlash, statik tahlil va testlarni (`vendor/bin/pint --dirty`, `phpstan`, `php artisan test`) loyiha ishlatadigan usulda, masalan Docker orqali, ishga tushir. Testlar dev yoki production bazaga ulanmaganini avval tekshir.
- Oxirida qaysi qatlamlarni yaratganing va qaysisini ataylab yaratmaganingni bir-ikki gapda ayt.
