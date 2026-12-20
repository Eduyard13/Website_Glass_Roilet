// Compact, category-specific closing sections. Existing answers are preserved.
const extraFaq = {
  "windows": [
    [
      "Можно ли установить рольставни на готовый фасад?",
      "При замере проверим основание, место под направляющие и открывание створок. По фотографии можно предварительно оценить, где поместится короб."
    ]
  ],
  "doors": [
    [
      "Можно ли сохранить высоту прохода?",
      "При сравнении встроенного и накладного монтажа учитывайте чистый просвет под коробом и расстояние между направляющими."
    ]
  ],
  "cottage": [
    [
      "Можно совместить разные полотна на одном фасаде?",
      "Да, для террасы и окон можно выбрать разные полотна и согласовать общий оттенок направляющих по образцам."
    ]
  ],
  "shops": [
    [
      "На что влияет частота открывания?",
      "От неё зависит выбор управления. Перед расчётом укажите, сколько раз в день открываются вход и секции витрины."
    ]
  ],
  "automatic": [
    [
      "Можно ли управлять несколькими полотнами отдельно?",
      "Заранее определите, какие секции должны двигаться вместе, а какие — по отдельности. Совместимость пульта, приёмника и приводов проверим при подборе."
    ]
  ],
  "bathroom-shutters": [
    [
      "Останется ли доступ к кранам?",
      "Проверьте, чтобы при поднятом полотне короб и направляющие не перекрывали доступ к кранам, счётчикам и фильтрам."
    ],
    [
      "Что сообщить до замера?",
      "Пришлите размеры ниши в нескольких точках и фото с открытыми коммуникациями. Отметьте выступающие трубы и облицовку."
    ]
  ],
  "alutech-shutters": [
    [
      "Можно ли подобрать профиль по фотографии?",
      "Фото поможет сузить выбор. Для подтверждения совместимости нужны маркировка и габариты; сверим их с документацией серии."
    ],
    [
      "Как выбрать управление?",
      "Укажите размеры проёма и как часто будет подниматься полотно. Совместимый привод подбирают вместе с профилем и комплектующими."
    ]
  ],
  "parking-cabinets": [
    [
      "Нужно ли согласовывать размещение шкафа?",
      "Проверьте правила конкретного паркинга и согласуйте расположение с управляющей организацией до заказа."
    ],
    [
      "Какие размеры нужны для расчёта?",
      "Ширина, высота и глубина ниши, желаемые полки и размер самой крупной вещи, которую планируете хранить."
    ]
  ],
  "grille-shutters": [
    [
      "Как оценить видимость выкладки?",
      "Сравните образцы полотна с нескольких точек торгового зала и с улицы. Обратите внимание на шаг ячеек и положение подсветки."
    ],
    [
      "Одинаковы ли предельные размеры у разных профилей?",
      "Нет. Допустимые размеры уточняют по документации профиля, а крепление — с учётом основания конкретного проёма."
    ]
  ],
  "printed-shutters": [
    [
      "Какой файл пригодится для согласования?",
      "Пришлите исходное изображение в максимально доступном разрешении. Формат и масштаб согласуем после замера."
    ],
    [
      "Будет ли рисунок виден при поднятом полотне?",
      "При подъёме рисунок уходит в короб вместе с полотном. Макет лучше оценивать в закрытом положении."
    ]
  ],
  "rolling-doors": [
    [
      "Что измерить перед расчётом ворот?",
      "Свободные ширину и высоту въезда, запас над проёмом под короб и расстояние по бокам под направляющие."
    ],
    [
      "Что учитывать при выборе привода?",
      "Укажите габариты полотна, как часто открываете ворота и как удобнее ими управлять. Аварийный подъём требует совместимой комплектации."
    ]
  ]
};
const destinations = {
  "terrace": [
    "Для террасы",
    "v3.1/s-05-1.webp"
  ],
  "veranda": [
    "Для веранды",
    "v3.1/s-12-1.webp"
  ],
  "gazebo": [
    "Для беседки",
    "v3.1/s-09-1.webp"
  ],
  "cafe": [
    "Для кафе и ресторанов",
    "v3.1/cafe.webp"
  ],
  "business": [
    "Для коммерческих помещений",
    "v3.1/s-35-1.webp"
  ],
  "manual": [
    "С ручным управлением",
    "v3.1/manual-case.webp"
  ],
  "equipment": [
    "Комплектация",
    "v3.1/arch2.webp"
  ],
  "windows": [
    "На окна",
    "images/catalog/na-okna-1.webp?v=2"
  ],
  "doors": [
    "На двери",
    "images/catalog/na-dveri-1.webp?v=2"
  ],
  "cottage": [
    "Для загородного дома",
    "images/catalog/na-dachu-1.webp?v=2"
  ],
  "shops": [
    "Для магазинов",
    "images/catalog/v-magazin-1.webp?v=2"
  ],
  "standard": [
    "Классические рольставни",
    "images/catalog/metallicheskie-1.webp?v=2"
  ],
  "shutters": [
    "Прозрачные рольставни",
    "images/catalog/prozrachnye-1.webp?v=2"
  ],
  "automatic": [
    "Автоматические рольставни",
    "images/catalog/avtomaticheskie-1.webp?v=2"
  ],
  "bathroom-shutters": [
    "Для санузла",
    "images/catalog/v-tualet-1.webp?v=2"
  ],
  "alutech-shutters": [
    "Рольставни ALUTECH",
    "images/catalog/alutech-1.webp?v=2"
  ],
  "parking-cabinets": [
    "Шкафы для паркинга",
    "images/catalog/rolletnye-shkafy-1.webp?v=2"
  ],
  "grille-shutters": [
    "Решётчатые рольставни",
    "images/catalog/reshetchatye-1.webp?v=2"
  ],
  "printed-shutters": [
    "С фотопечатью",
    "images/catalog/s-fotopechatyu-1.webp?v=2"
  ],
  "rolling-doors": [
    "Рулонные ворота",
    "images/catalog/rulonnye-vorota-1.webp?v=2"
  ]
};
const recommendations = {
  "terrace": [
    "shutters",
    "veranda",
    "cafe"
  ],
  "veranda": [
    "shutters",
    "terrace",
    "gazebo"
  ],
  "gazebo": [
    "shutters",
    "terrace",
    "veranda"
  ],
  "cafe": [
    "terrace",
    "shops",
    "shutters"
  ],
  "business": [
    "shops",
    "grille-shutters",
    "automatic"
  ],
  "manual": [
    "automatic",
    "equipment",
    "standard"
  ],
  "equipment": [
    "manual",
    "automatic",
    "shutters"
  ],
  "windows": [
    "cottage",
    "standard",
    "automatic"
  ],
  "doors": [
    "standard",
    "rolling-doors",
    "automatic"
  ],
  "cottage": [
    "windows",
    "terrace",
    "shutters"
  ],
  "shops": [
    "grille-shutters",
    "shutters",
    "standard"
  ],
  "standard": [
    "windows",
    "doors",
    "shutters"
  ],
  "shutters": [
    "terrace",
    "veranda",
    "gazebo"
  ],
  "automatic": [
    "manual",
    "equipment",
    "rolling-doors"
  ],
  "bathroom-shutters": [
    "standard",
    "manual"
  ],
  "alutech-shutters": [
    "standard",
    "automatic",
    "grille-shutters"
  ],
  "parking-cabinets": [
    "standard",
    "manual"
  ],
  "grille-shutters": [
    "shops",
    "shutters",
    "automatic"
  ],
  "printed-shutters": [
    "shops",
    "bathroom-shutters",
    "standard"
  ],
  "rolling-doors": [
    "automatic",
    "alutech-shutters",
    "standard"
  ]
};
const materials = {
  "terrace": [
    [
      "terrace-guide",
      "Как выбрать рольставни для террасы"
    ],
    [
      "winter-care",
      "Прозрачные рольставни зимой"
    ]
  ],
  "veranda": [
    [
      "soft-windows",
      "Прозрачные рольставни или мягкие окна?"
    ],
    [
      "rain",
      "Как защитить веранду от косого дождя"
    ]
  ],
  "gazebo": [
    [
      "gazebo-plan",
      "Как спланировать закрытие беседки"
    ],
    [
      "terrace-guide",
      "Как выбрать рольставни для террасы"
    ]
  ],
  "cafe": [
    [
      "restaurant",
      "Как выбрать рольставни для летней площадки кафе"
    ],
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ]
  ],
  "business": [
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ],
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ]
  ],
  "manual": [
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ],
    [
      "service",
      "Сервис и ремонт"
    ]
  ],
  "equipment": [
    [
      "cost",
      "Из чего складывается стоимость рольставней"
    ],
    [
      "colours",
      "Как подобрать цвет к фасаду"
    ]
  ],
  "windows": [
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ],
    [
      "colours",
      "Как подобрать цвет к фасаду"
    ]
  ],
  "doors": [
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ],
    [
      "measure",
      "Подготовка к замеру"
    ]
  ],
  "cottage": [
    [
      "colours",
      "Как подобрать цвет к фасаду"
    ],
    [
      "cost",
      "Из чего складывается стоимость рольставней"
    ]
  ],
  "shops": [
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ],
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ]
  ],
  "standard": [
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ],
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ]
  ],
  "shutters": [
    [
      "glass",
      "Поликарбонат или стекло для веранды"
    ],
    [
      "cleaning",
      "Уход за прозрачным полотном"
    ],
    [
      "winter-care",
      "Прозрачные рольставни зимой"
    ]
  ],
  "automatic": [
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ],
    [
      "service",
      "Сервис и ремонт"
    ]
  ],
  "bathroom-shutters": [
    [
      "measure",
      "Подготовка к замеру"
    ],
    [
      "warranty",
      "Гарантия и обслуживание"
    ]
  ],
  "alutech-shutters": [
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ],
    [
      "warranty",
      "Гарантия и обслуживание"
    ]
  ],
  "parking-cabinets": [
    [
      "measure",
      "Подготовка к замеру"
    ],
    [
      "service",
      "Сервис и ремонт"
    ]
  ],
  "grille-shutters": [
    [
      "control",
      "Ручное управление, кнопка или пульт"
    ],
    [
      "mounting",
      "Накладной или встроенный монтаж"
    ]
  ],
  "printed-shutters": [
    [
      "colours",
      "Как подобрать цвет к фасаду"
    ],
    [
      "measure",
      "Подготовка к замеру"
    ]
  ],
  "rolling-doors": [
    [
      "installation",
      "Как проходит монтаж"
    ],
    [
      "service",
      "Сервис и ремонт"
    ]
  ]
};

const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderCatalogJourney(id,{questions}={}){
 const related=recommendations[id];
 if(!related) throw Error('Missing catalog ending: '+id);
 const faq=[...(questions?.items||[]),...(extraFaq[id]||[])];
 const faqBlock=`<section class="answers catalogJourneyAnswers" id="category-faq" aria-labelledby="category-faq-title"><h2 id="category-faq-title">Частые вопросы</h2><div>${faq.map(([q,a,href,label],i)=>`<details><summary><span>${String(i+1).padStart(2,'0')}</span>${esc(q)}</summary><p>${esc(a)}</p>${href&&label?`<a href="${esc(href)}">${esc(label)} ↗</a>`:""}</details>`).join('')}</div></section>`;
 const cards=related.map((route,i)=>{const [label,image]=destinations[route];return `<a href="${route}.html"${id==='shutters'?` id="place${i}"`:''}><img src="${image}" alt="" loading="lazy" decoding="async" width="624" height="480"><div><strong>${esc(label)}</strong></div></a>`;}).join('');
 return faqBlock+`<section class="collection catalogRelated" id="catalog-related" aria-labelledby="catalog-related-title"><h2 id="catalog-related-title">Также рекомендуем</h2><div class="catalogRelatedCards" data-related-count="${related.length}">${cards}</div><nav class="catalogReading" aria-label="Полезные материалы"><span>Полезно перед заказом</span><ul>${materials[id].map(([route,label])=>`<li><a href="${route}.html">${esc(label)}</a></li>`).join('')}</ul></nav></section>`;
}
