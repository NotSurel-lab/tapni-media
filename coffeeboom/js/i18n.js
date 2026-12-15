/* Coffee Boom — языки РУ / ҚЗ / EN. Язык берётся из ?lang=kk|en (ссылки в шапке), по умолчанию русский.
   Словарь: русский текст → [казахский, английский]. apply() переводит страницу, t() — тексты из скриптов.
   ?lang=en&debug — в консоль выводятся тексты, оставшиеся без перевода. */
(function () {
  var m = /[?&]lang=(kk|en)\b/.exec(location.search), lang = m ? m[1] : 'ru', col = lang === 'en' ? 1 : 0;
  var D = {
    // шапка, заставка, заголовок вкладки
    'Концепт · Coffee Boom — сеть кофеен с 2010 года': ['Концепт · Coffee Boom — 2010 жылдан бергі кофеханалар желісі', 'Concept · Coffee Boom — coffee shop chain since 2010'],
    'Концепт редизайна сайта Coffee Boom · не официальный сайт': ['Coffee Boom сайтын қайта жобалау концепті · ресми сайт емес', 'Coffee Boom website redesign concept · not the official site'],
    '120+ кофеен в 21 городе. Свой кофе, своя кухня, свои десерты ручной работы — с 2010 года.': ['21 қаладағы 120+ кофехана. Өз кофеміз, өз асүйіміз, қолдан жасалған өз десерттеріміз — 2010 жылдан бері.', '120+ coffee shops in 21 cities. Our own coffee, our own kitchen, our own handmade desserts — since 2010.'],
    'Загрузка': ['Жүктелуде', 'Loading'],
    'Варим кофе': ['Кофе қайнатып жатырмыз', 'Brewing coffee'],
    'Готово': ['Дайын', 'Ready'],
    'Форматы': ['Форматтар', 'Formats'],
    'Производство': ['Өндіріс', 'Production'],
    'Бонусы': ['Бонустар', 'Rewards'],
    'Франшиза': ['Франшиза', 'Franchise'],
    'Журнал': ['Журнал', 'Journal'],
    'Найти кофейню': ['Кофехана табу', 'Find a coffee shop'],
    'Меню': ['Мәзір', 'Menu'],
    // первый экран
    'Сеть кофеен · с 2010 года': ['Кофеханалар желісі · 2010 жылдан бері', 'Coffee shop chain · since 2010'],
    'Место, где становятся <em>друзьями</em>': ['<em>Дос</em> болатын орын', 'A place where people become <em>friends</em>'],
    'Свой кофе, своя кухня и десерты ручной работы — и атмосфера, в которую хочется возвращаться.': ['Өз кофеміз, өз асүйіміз, қолдан жасалған десерттер — және қайта оралғың келетін атмосфера.', 'Our own coffee, our own kitchen and handmade desserts — in an atmosphere you want to come back to.'],
    'Найти кофейню рядом →': ['Жақын кофехананы табу →', 'Find one nearby →'],
    'Кешбэк до 10%': ['10%-ға дейін кешбэк', 'Up to 10% cashback'],
    'кофеен': ['кофехана', 'coffee shops'],
    'город в 2 странах': ['қала, 2 елде', 'cities in 2 countries'],
    'гостей каждый день': ['күн сайынғы қонақ', 'guests every day'],
    'десертов своего производства': ['өзіміз жасайтын десерт', 'desserts made in-house'],
    'Логотип Coffee Boom, собранный из кофейных зёрен': ['Кофе дәндерінен құралған Coffee Boom логотипі', 'Coffee Boom logo made of coffee beans'],
    'Наведите курсор — зёрна расступятся. Кликните — разлетятся': ['Курсорды апарыңыз — дәндер ығысады. Басыңыз — шашырап кетеді', 'Hover — the beans move aside. Click — they scatter'],
    'Коснитесь логотипа — зёрна разлетятся': ['Логотипті түртіңіз — дәндер шашырап кетеді', 'Tap the logo — the beans scatter'],
    'Города': ['Қалалар', 'Cities'],
    'Гости в кофейне Coffee Boom': ['Coffee Boom кофеханасындағы қонақтар', 'Guests at a Coffee Boom coffee shop'],
    'Кофе и десерты': ['Кофе мен десерттер', 'Coffee and desserts'],
    'Зал кофейни': ['Кофехана залы', 'Coffee shop interior'],
    'Бариста за работой': ['Жұмыстағы бариста', 'Barista at work'],
    // форматы
    'Кофейня для каждого': ['Әркімге өз кофеханасы', 'A coffee shop for everyone'],
    'Спешите на работу или хотите провести вечер с друзьями — выберите свой формат.': ['Жұмысқа асығып барасыз ба, әлде кешті достарыңызбен өткізгіңіз келе ме — өз форматыңызды таңдаңыз.', 'Rushing to work or spending an evening with friends — pick your format.'],
    '120+ кофеен': ['120+ кофехана', '120+ coffee shops'],
    'Классическая Coffee Boom: свой кофе, своя кухня, свои десерты. Одна из кофеен наверняка рядом с вами.': ['Классикалық Coffee Boom: өз кофеміз, өз асүйіміз, өз десерттеріміз. Кофеханаларымыздың бірі сөзсіз жаныңызда.', 'Classic Coffee Boom: our own coffee, kitchen and desserts. One of our coffee shops is surely near you.'],
    'Новый формат': ['Жаңа формат', 'New format'],
    'Обжарка зерна каждый день в 12:00 и выпечка прямо при вас. Coffee, food, vibe.': ['Күн сайын сағат 12:00-де дән қуыру және көз алдыңызда пісірілетін тоқаштар. Coffee, food, vibe.', 'Beans roasted daily at 12:00 and pastries baked right in front of you. Coffee, food, vibe.'],
    'Кофе с собой — быстро, по пути и с тем же вкусом.': ['Алып кететін кофе — жылдам, жол-жөнекей және сол баяғы дәмімен.', 'Coffee to go — quick, on your way, with the same great taste.'],
    // всё своё
    'Всё своё': ['Бәрі өзіміздікі', 'All our own'],
    'Обжариваем, печём и готовим<br><em>каждый день</em>': ['Қуырамыз, пісіреміз, әзірлейміз —<br><em>күн сайын</em>', 'We roast, bake and cook<br><em>every day</em>'],
    'Потому что настоящий вкус не бывает вчерашним. От зерна и рецептуры до витрины — 100% своё.': ['Себебі нағыз дәм ешқашан кешегі болмайды. Дән мен рецептурадан витринаға дейін — 100% өзіміздікі.', 'Because real taste is never yesterday’s. From beans and recipes to the display case — 100% our own.'],
    'Зелёное кофейное зерно': ['Жасыл кофе дәні', 'Green coffee beans'],
    'Своя обжарка': ['Өз қуыруымыз', 'Our own roastery'],
    'Собственный ростер и контроль каждого этапа — кофе попадает в чашку максимально свежим. Зерно можно купить домой.': ['Өз ростеріміз және әр кезеңді бақылау — кофе кесеге барынша балғын күйінде жетеді. Дәнді үйге де сатып алуға болады.', 'Our own roaster and control at every stage — coffee reaches your cup as fresh as possible. You can also buy beans to take home.'],
    'Отбираем зелёное зерно напрямую': ['Жасыл дәнді тікелей іріктейміз', 'We source green beans directly'],
    'Обжариваем под контролем': ['Бақылаумен қуырамыз', 'We roast under strict control'],
    'Фасуем — свежесть в каждой пачке': ['Буып-түйеміз — әр қорапта балғындық', 'We pack it — freshness in every bag'],
    'В кофейни и к вам домой': ['Кофеханаларға және сіздің үйіңізге', 'To our coffee shops and to your home'],
    'Десерт Лаборатории сладостей': ['Тәттілер зертханасының десерті', 'A dessert from the Sweet Lab'],
    'Лаборатория сладостей': ['Тәттілер зертханасы', 'The Sweet Lab'],
    'Десерты ручной работы по рецептам со всего мира, адаптированным под вкусы наших гостей.': ['Әлемнің түкпір-түкпірінен алынып, қонақтарымыздың талғамына бейімделген рецептілер бойынша қолдан жасалған десерттер.', 'Handmade desserts from recipes from around the world, adapted to our guests’ tastes.'],
    'Торты': ['Торттар', 'Cakes'],
    'Пирожные': ['Пирожныйлар', 'Pastries'],
    'Конфеты': ['Кәмпиттер', 'Candies'],
    'Авторские десерты': ['Авторлық десерттер', 'Signature desserts'],
    'Фабрика кухни Coffee Boom': ['Coffee Boom ас фабрикасы', 'Coffee Boom Food Factory'],
    'с 2015': ['2015 жылдан', 'since 2015'],
    'Фабрика кухни': ['Ас фабрикасы', 'Food Factory'],
    'Никаких полуфабрикатов: свежая выпечка и продукция для кухни из продуктов, которые мы выбираем сами.': ['Ешқандай жартылай фабрикат жоқ: өзіміз таңдаған өнімдерден жасалған балғын тоқаштар мен асүй өнімдері.', 'No semi-finished products: fresh bakery and kitchen goods made from ingredients we choose ourselves.'],
    'Хлеб и выпечка': ['Нан мен тоқаштар', 'Bread and pastries'],
    'Кухня': ['Асүй', 'Kitchen'],
    'Единый стандарт в 21 городе': ['21 қалада бірыңғай стандарт', 'One standard in 21 cities'],
    // лояльность и калькулятор
    'Программа лояльности': ['Адалдық бағдарламасы', 'Loyalty program'],
    'Чем чаще заходите — тем больше получаете': ['Неғұрлым жиі келсеңіз — соғұрлым көп аласыз', 'The more often you visit, the more you get'],
    '1 балл = 1 тенге · оплата баллами до 20% чека': ['1 балл = 1 теңге · чектің 20%-ына дейін баллмен төлеу', '1 point = 1 tenge · pay up to 20% of the bill with points'],
    'Загрузите в<b>App Store</b>': ['Жүктеп алыңыз<b>App Store</b>', 'Download on the<b>App Store</b>'],
    'Доступно в<b>Google Play</b>': ['Жүктеп алыңыз<b>Google Play</b>', 'Get it on<b>Google Play</b>'],
    'Бонусная карта Coffee Boom. Перетащите или используйте стрелки, чтобы покрутить.': ['Coffee Boom бонус картасы. Айналдыру үшін сүйреңіз немесе көрсеткілерді басыңыз.', 'Coffee Boom rewards card. Drag it or use the arrow keys to spin it.'],
    '1 балл = 1 ₸': ['1 балл = 1 ₸', '1 point = 1 ₸'],
    'Оплата баллами до 20% чека': ['Чектің 20%-ына дейін баллмен төлеу', 'Pay up to 20% of the bill with points'],
    '↻ Потяните карту, чтобы покрутить': ['↻ Айналдыру үшін картаны тартыңыз', '↻ Drag the card to spin it'],
    'Уровень 1': ['1-деңгей', 'Level 1'],
    'Уровень 2': ['2-деңгей', 'Level 2'],
    'Уровень 3': ['3-деңгей', 'Level 3'],
    'Постоянный гость': ['Тұрақты қонақ', 'Regular Guest'],
    'Друг Coffee Boom': ['Coffee Boom досы', 'Coffee Boom Friend'],
    'Завсегдатай': ['Төрдегі қонақ', 'House Regular'],
    'Постоянный': ['Тұрақты', 'Regular'],
    'Друг': ['Дос', 'Friend'],
    'Сразу после регистрации в приложении': ['Қосымшада тіркелген бойда', 'Right after signing up in the app'],
    '50 визитов за год': ['Жылына 50 келу', '50 visits a year'],
    '70 визитов — максимальный кешбэк': ['70 келу — ең жоғары кешбэк', '70 visits for maximum cashback'],
    'Калькулятор кешбэка': ['Кешбэк калькуляторы', 'Cashback calculator'],
    'Сколько вернётся баллами': ['Баллмен қанша қайтады', 'How much comes back in points'],
    'Захожу в неделю': ['Аптасына келемін', 'Visits per week'],
    'Средний чек': ['Орташа чек', 'Average bill'],
    'Вернётся за год': ['Бір жылда қайтады', 'Back per year'],
    'В месяц': ['Айына', 'Per month'],
    'Уровень к концу года': ['Жыл соңындағы деңгей', 'Level by year end'],
    'Скачайте приложение и зарегистрируйтесь — бесплатно': ['Қосымшаны жүктеп, тіркеліңіз — тегін', 'Download the app and sign up — it’s free'],
    'Получайте баллы с каждого заказа от 2 500 ₸': ['2 500 ₸-ден басталатын әр тапсырыстан балл алыңыз', 'Earn points on every order from 2 500 ₸'],
    'Оплачивайте баллами до 20% от счёта': ['Шоттың 20%-ына дейін баллмен төлеңіз', 'Pay up to 20% of the bill with points'],
    'Заходите чаще — растёт уровень и кешбэк': ['Жиі келіңіз — деңгей мен кешбэк өседі', 'Visit more often — your level and cashback grow'],
    'Баллы начисляются с заказа от 2 500 ₸ — добавьте десерт к кофе 🙂': ['Балл 2 500 ₸-ден басталатын тапсырыстан беріледі — кофеге десерт қосыңыз 🙂', 'Points are earned on orders from 2 500 ₸ — add a dessert to your coffee 🙂'],
    'Новый уровень:': ['Жаңа деңгей:', 'Next level:'],
    'До уровня «Друг» нужно больше 50 визитов в год.': ['«Дос» деңгейіне жету үшін жылына 50-ден көп келу керек.', 'To reach “Friend” you need more than 50 visits a year.'],
    'Расчёт примерный, по условиям программы.': ['Есеп шамамен, бағдарлама шарттары бойынша.', 'Approximate estimate based on the program terms.'],
    // франшиза
    'Больше, чем франшиза': ['Франшизадан да артық', 'More than a franchise'],
    'от 18 млн ₸': ['18 млн ₸-ден', 'from 18 mln ₸'],
    'инвестиции в кофейню 200–400 м²': ['200–400 м² кофеханаға салынатын инвестиция', 'investment in a 200–400 m² coffee shop'],
    '18–22 мес': ['18–22 ай', '18–22 months'],
    'окупаемость по данным партнёров': ['серіктестер деректері бойынша өтелу мерзімі', 'payback period, according to partners'],
    'проектов запускаем прямо сейчас': ['жобаны дәл қазір іске қосып жатырмыз', 'projects launching right now'],
    'Бизнес-модель, проверенная с 2010 года': ['2010 жылдан бері сыналған бизнес-модель', 'A business model proven since 2010'],
    'Обучение команды по нашим стандартам': ['Команданы біздің стандарттарымыз бойынша оқыту', 'Team training to our standards'],
    'Помощь от выбора локации до первого дня': ['Орын таңдаудан бастап алғашқы күнге дейін көмек', 'Help from choosing a location to opening day'],
    'Поддержка на всех этапах, не только на старте': ['Тек бастапқыда емес, барлық кезеңде қолдау', 'Support at every stage, not just at launch'],
    'Получить расчёт для своего города': ['Өз қалаңыз үшін есеп алу', 'Get an estimate for your city'],
    'Позвонить': ['Қоңырау шалу', 'Call us'],
    'Интерьер кофейни': ['Кофехана интерьері', 'Coffee shop interior'],
    // карта
    'Кофейни на карте': ['Картадағы кофеханалар', 'Coffee shops on the map'],
    'Высота столбика — сколько кофеен в городе. Крутите карту и выбирайте город.': ['Бағананың биіктігі — қаладағы кофеханалар саны. Картаны айналдырып, қала таңдаңыз.', 'Bar height shows how many coffee shops a city has. Spin the map and pick a city.'],
    'Потяните, чтобы повернуть': ['Бұру үшін тартыңыз', 'Drag to rotate'],
    'Город': ['Қала', 'City'],
    '📍 Найти ближайшую ко мне': ['📍 Маған ең жақынын табу', '📍 Find the nearest to me'],
    '📍 Обновить местоположение': ['📍 Орналасқан жерді жаңарту', '📍 Update my location'],
    'Открыть в 2ГИС →': ['2ГИС-те ашу →', 'Open in 2GIS →'],
    'Все кофейни города в 2ГИС →': ['Қаладағы барлық кофехана 2ГИС-те →', 'All coffee shops in the city on 2GIS →'],
    'Все': ['Барлығы', 'All'],
    'Геолокация недоступна — выберите город': ['Геолокация қолжетімсіз — қаланы таңдаңыз', 'Geolocation is unavailable — choose a city'],
    'Определяем, где вы…': ['Қайда екеніңізді анықтап жатырмыз…', 'Finding your location…'],
    'Ближайшая к вам:': ['Сізге ең жақыны:', 'Nearest to you:'],
    'Не удалось определить местоположение — выберите город из списка': ['Орналасқан жерді анықтау мүмкін болмады — тізімнен қаланы таңдаңыз', 'Couldn’t find your location — choose a city from the list'],
    'м': ['м', 'm'], 'км': ['км', 'km'],
    'Пн': ['Дс', 'Mon'], 'Вт': ['Сс', 'Tue'], 'Ср': ['Ср', 'Wed'], 'Чт': ['Бс', 'Thu'], 'Пт': ['Жм', 'Fri'], 'Сб': ['Сн', 'Sat'], 'Вс': ['Жс', 'Sun'],
    'Алматы': ['Алматы', 'Almaty'], 'Астана': ['Астана', 'Astana'], 'Актау': ['Ақтау', 'Aktau'], 'Атырау': ['Атырау', 'Atyrau'],
    'Павлодар': ['Павлодар', 'Pavlodar'], 'Экибастуз': ['Екібастұз', 'Ekibastuz'], 'Шымкент': ['Шымкент', 'Shymkent'],
    'Петропавловск': ['Петропавл', 'Petropavl'], 'Темиртау': ['Теміртау', 'Temirtau'], 'Кокшетау': ['Көкшетау', 'Kokshetau'],
    'Щучинск': ['Щучинск', 'Shchuchinsk'], 'Семей': ['Семей', 'Semey'], 'Жезказган': ['Жезқазған', 'Zhezkazgan'],
    'Кызылорда': ['Қызылорда', 'Kyzylorda'], 'Караганда': ['Қарағанды', 'Karaganda'], 'Москва': ['Мәскеу', 'Moscow'],
    'Туркестан': ['Түркістан', 'Turkistan'], 'Боровое': ['Бурабай', 'Burabay'], 'Костанай': ['Қостанай', 'Kostanay'],
    'Усть-Каменогорск': ['Өскемен', 'Oskemen'], 'Актобе': ['Ақтөбе', 'Aktobe'],
    // журнал и подвал
    'Истории, люди, кофе': ['Оқиғалар, адамдар, кофе', 'Stories, people, coffee'],
    'Все статьи': ['Барлық мақалалар', 'All articles'],
    'Редакция Coffee Boom': ['Coffee Boom редакциясы', 'Coffee Boom editors'],
    'Распространение кофе в мире': ['Кофенің әлемге таралуы', 'How coffee spread around the world'],
    'Как люди учились готовить кофе': ['Адамдар кофе әзірлеуді қалай үйренді', 'How people learned to make coffee'],
    'Легенды открытия кофе': ['Кофенің ашылуы туралы аңыздар', 'Legends of the discovery of coffee'],
    'Читать →': ['Оқу →', 'Read →'],
    'Компания': ['Компания', 'Company'],
    'О нас': ['Біз туралы', 'About us'],
    'Обжарка': ['Қуыру', 'Roastery'],
    'Вакансии': ['Бос орындар', 'Jobs'],
    'Гостям': ['Қонақтарға', 'For guests'],
    'Контакты': ['Байланыс', 'Contacts'],
    'Партнёрам': ['Серіктестерге', 'For partners'],
    'Поставщикам': ['Жеткізушілерге', 'Suppliers'],
    'Предложить помещение': ['Үй-жай ұсыну', 'Offer a location'],
    'Рекламодателям': ['Жарнама берушілерге', 'Advertising'],
    'Политика конфиденциальности': ['Құпиялық саясаты', 'Privacy policy'],
    'Быстрые действия': ['Жылдам әрекеттер', 'Quick actions'],
    'Кофейня рядом': ['Жақын кофехана', 'Nearby'],
    // заявка на франшизу
    'Закрыть': ['Жабу', 'Close'],
    'Расчёт кофейни для вашего города': ['Сіздің қалаңыз үшін кофехана есебі', 'A coffee shop estimate for your city'],
    'Оставьте контакты — менеджер франшизы пришлёт финмодель, форматы и требования к помещению.': ['Байланыс деректеріңізді қалдырыңыз — франшиза менеджері қаржылық модельді, форматтарды және үй-жайға қойылатын талаптарды жібереді.', 'Leave your contacts — our franchise manager will send the financial model, formats and premises requirements.'],
    'Как к вам обращаться?': ['Сізге қалай жүгінейік?', 'What should we call you?'],
    'Имя': ['Аты', 'Name'],
    'Введите номер полностью': ['Нөмірді толық енгізіңіз', 'Enter the full number'],
    'Телефон': ['Телефон', 'Phone'],
    'Укажите город': ['Қаланы көрсетіңіз', 'Enter your city'],
    'Помещение': ['Үй-жай', 'Premises'],
    'Есть своё': ['Өзімдікі бар', 'I have my own'],
    'Ищу в аренду': ['Жалға іздеймін', 'Looking to rent'],
    'Пока нет': ['Әзірге жоқ', 'Not yet'],
    'Комментарий': ['Түсініктеме', 'Comment'],
    'Например: интересует формат Express у бизнес-центра': ['Мысалы: бизнес-орталық жанындағы Express форматы қызықтырады', 'E.g. interested in the Express format near a business center'],
    'Согласен на обработку персональных данных': ['Дербес деректерімді өңдеуге келісемін', 'I agree to the processing of my personal data'],
    'Отправить заявку': ['Өтінім жіберу', 'Send request'],
    'Почти готово!': ['Аз қалды!', 'Almost done!'],
    'Открылось письмо с вашей заявкой — нажмите «Отправить». Если почта не открылась, позвоните:': ['Өтініміңіз бар хат ашылды — «Жіберу» түймесін басыңыз. Пошта ашылмаса, қоңырау шалыңыз:', 'An email with your request has opened — press “Send”. If your mail app didn’t open, call us:'],
    'Хорошо': ['Жақсы', 'OK'],
    'Здравствуйте! Хочу получить расчёт по франшизе Coffee Boom.': ['Сәлеметсіз бе! Coffee Boom франшизасы бойынша есеп алғым келеді.', 'Hello! I’d like to get an estimate for a Coffee Boom franchise.'],
    'Франшиза Coffee Boom': ['Coffee Boom франшизасы', 'Coffee Boom franchise']
  };
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  var N = {};
  for (var k in D) N[norm(k)] = D[k];
  function t(s) { var v = lang !== 'ru' && s && N[norm(s)]; return v ? v[col] : s; }

  var CYR = /[А-Яа-яЁё]/, ATTR = ['alt', 'aria-label', 'title', 'placeholder', 'data-err'];
  function walk(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) {
        var v = CYR.test(n.data) && t(n.data);
        if (v && v !== n.data) n.data = n.data.match(/^\s*/)[0] + v + n.data.match(/\s*$/)[0];
      } else if (n.nodeType === 1 && n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') {
        ATTR.forEach(function (a) { var s = n.getAttribute(a); if (s && CYR.test(s)) n.setAttribute(a, t(s)); });
        // заголовок с <em>/<b>/<br> переводится целиком, иначе ломается порядок слов
        var h = n.children.length && N[norm(n.innerHTML)];
        if (h) n.innerHTML = h[col]; else walk(n);
      }
    }
  }
  function apply() {
    document.querySelectorAll('.lang a[data-lang]').forEach(function (a) {
      var on = a.getAttribute('data-lang') === lang;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (lang === 'ru') return;
    walk(document.body);
    // страницы официального сайта — на том же языке; статей журнала на ҚЗ/EN у них нет
    document.querySelectorAll('a[href*="coffeeboom.kz/ru/"]').forEach(function (a) {
      if (!/\/ru\/blog\/./.test(a.href)) a.href = a.href.replace('/ru/', lang === 'en' ? '/en/' : '/');
    });
    if (lang === 'en' && /[?&]debug\b/.test(location.search)) {
      var left = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) if (CYR.test(w.currentNode.data) && !w.currentNode.parentNode.closest('script,style,#mpList')) left.push(norm(w.currentNode.data));
      console.warn('i18n: без перевода ' + left.length, left);
    }
  }
  document.documentElement.lang = lang;
  if (lang !== 'ru') {
    document.title = t(document.title);
    var d = document.querySelector('meta[name=description]');
    if (d) d.content = t(d.content);
  }
  window.CB_I18N = { lang: lang, t: t, apply: apply };
})();
