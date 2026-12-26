'use strict';

const english = {
  'А как ты её будешь звать?': 'And what will you call her?',
  'Внучку? Асенькой. Мне теперь очень нравится это имя.': 'My granddaughter? Asya. I’ve grown very fond of that name.',
  'Набережная': 'Waterfront',
  'Парк аттракционов': 'Amusement Park',
  'Переулок сакуры': 'Cherry Blossom Lane',
  'Станция у моря': 'Seaside Station',
  'Затопленная библиотека': 'Flooded Library',
  'Старый маяк': 'Old Lighthouse',

  'Бумажный кораблик': 'Paper Boat',
  'У него на дне дырочка. Маша говорит, что так он видит море.':
    'There’s a tiny hole in the bottom. Masha says it’s so the boat can see the sea.',
  'Фотография': 'Photograph',
  'С высоты колеса видно даже наш балкон. На обороте Маша нарисовала нас с одинаковыми бантами.':
    'You can even see our balcony from the top of the wheel. On the back, Masha drew us wearing matching bows.',
  'Маленький ключ': 'Little Key',
  'На зубчике застряла розовая щепка. За пятьдесят лет дерево так и не отпустило ключ.':
    'A pink splinter is caught in the teeth. Fifty years, and the tree still wouldn’t let go of the key.',
  'Музыкальная шкатулка': 'Music Box',
  'Последняя нота всегда звучит дважды. Бабушка, когда напевает, тоже так делает.':
    'The last note always plays twice. Grandma does that too when she hums.',
  'Письмо из библиотеки': 'Letter from the Library',
  '«Если дождь кончится, зажги фонарь у маяка. Я увижу. Даже если ты по ту сторону».':
    '“If the rain stops, light the lantern by the lighthouse. I’ll see it. Even if you’re on the other side.”',

  'Вернись к кофейне слева. Там тебя ждут.': 'Go left to the café. Someone’s waiting for you.',
  'Иди направо • ': 'Head right • ',
  'Иди налево • ': 'Head left • ',
  'Встань в светящиеся круги и нажми ↓': 'Stand in the glowing ripples and press ↓',
  'Познакомься с девочкой в трамвае • E': 'Meet the girl on the tram • E',
  'Возьми у Маши бумажный кораблик • E': 'Take Masha’s paper boat • E',
  'Заберись к водостоку справа и открой вентиль': 'Climb up to the drain on the right and open the valve',
  'Прыгни в лужу под водостоком • ↓': 'Dive into the puddle under the drain • ↓',
  'Подойди к Маше у карусели и сделайте снимок': 'Join Masha by the carousel for a photo',
  'Ася! Сюда, пока фотограф не ушёл. Встань поближе.': 'Asya! Over here, before the photographer leaves. Come closer.',
  'А вдруг на снимке будет только одна из нас? Вчера в луже я видела только себя.': 'What if only one of us shows up? Yesterday I could only see myself in the puddle.',
  'Тогда я тебя дорисую. Хочешь, с таким же бантом, как у меня?': 'Then I’ll draw you in. Want a bow just like mine?',
  'Ветер подхватил снимок!': 'The wind caught the photo!',
  'Покажи Маше снимок у карусели': 'Show Masha the photo by the carousel',
  'Доберись до снимка у колеса обозрения справа': 'Get the photo to the right of the Ferris wheel',
  'Посади вишнёвую косточку в центре переулка': 'Plant the cherry pit in the middle of the lane',
  'Найди в прошлом место для косточки': 'Find a spot in the past to plant the cherry pit',
  'Вернись в настоящее и посмотри, что выросло': 'Go back to the present to see what’s grown',
  'Прыгай по ветвям к золотому ключику': 'Jump from branch to branch to reach the golden key',
  'Поднимись к рычагу над багажом': 'Climb to the lever above the luggage',
  'Когда здесь ещё ходили поезда? Загляни в лужу': 'When did trains run here? Look in the puddle',
  'Вернись в настоящее за шкатулкой': 'Return to the present for the music box',
  'С ящика прыгни на тележку и доберись до шкатулки': 'Jump from the crate to the cart to reach the music box',
  'Перекрой течь под потолком, пока труба цела': 'Seal the leak near the ceiling before the pipe bursts',
  'В прошлом трубу ещё можно починить': 'You can still fix the pipe in the past',
  'Проверь, ушла ли вода в настоящем': 'See if the water has drained away in the present',
  'Найди Машино письмо под стеллажами справа': 'Find Masha’s letter under the shelves on the right',
  'Зажги верхний фонарь у маяка': 'Climb up and light the lantern by the lighthouse',
  'Найди последнюю лужу в луче маяка': 'Find the last puddle in the lighthouse beam',
  'Поговори с Машей у моря': 'Talk to Masha by the sea',

  'В дневнике • ': 'In your journal • ',

  'Девочка': 'Girl',
  'Лови! Только за бортик. На дне дырочка, чтобы он видел море.':
    'Here! Hold it by the edge. There’s a tiny hole in the bottom so it can see the sea.',
  'Ася': 'Asya',
  'Ты меня видела? Оттуда, из лужи?': 'You could see me? From inside the puddle?',
  'Маша': 'Masha',
  'Ага. Я тебе уже третью остановку машу! Я Маша. А ты?': 'Uh-huh. I’ve been waving at you for three stops! I’m Masha. What’s your name?',
  'Ася. Странно… Бабушка говорила, что последний трамвай ушёл отсюда пятьдесят лет назад.':
    'Asya. That’s funny… Grandma said the last tram left here fifty years ago.',
  'Так вот же он! Смотри, уходит. Давай завтра в парк? Покажу тебе весь город с колеса.':
    'But there it is! Look, it’s leaving. Want to go to the park tomorrow? I’ll show you the whole town from the wheel.',

  'Вода бежит на мостовую': 'Water spills onto the cobblestones',
  'А вот и наш снимок! Маша нарисовала мне бант. И коту тоже.':
    'There’s our photo! Masha drew a bow on me. And one on the cat, too.',
  'Возьми. Это косточка от самой сладкой вишни. Бабушка всегда оставляет мне последнюю.':
    'Here. It’s the pit from the sweetest cherry. My grandma always saves the last one for me.',
  'Моя тоже! Давай посадим её возле кафе? Я завтра узнаю, какая она через пятьдесят лет.':
    'Mine too! Let’s plant it by the café. Tomorrow I’ll see what it looks like in fifty years.',
  'Тогда я спрячу для тебя кое-что на самой верхней ветке. Только не подглядывай!':
    'Then I’ll hide something for you on the very top branch. No peeking!',
  'Полей её из ладошек. А теперь беги смотреть! Я пока здесь посижу.':
    'Cup your hands and give it a little water. Now go see! I’ll sit here and wait.',
  'Тёплый… Как будто ты только что держала его в ладони. А на ленточке написано «На вокзале».':
    'It’s warm… Like you just had it in your hand. The ribbon says “At the station.”',
  'Багажная тележка тронулась': 'The luggage cart starts moving',
  'Ключ подошёл. А в крышку вклеен читательский билет Маши.':
    'The key fits! Masha’s library card is glued inside the lid.',
  'Эту песенку я знаю. В конце нужно дважды нажать одну и ту же клавишу. Бабушка меня научила.':
    'I know this tune. You play the same key twice at the end. Grandma taught me.',
  'Труба больше не течёт': 'The pipe has stopped leaking',
  '«Асенька, у нас уже третий день сухо. Я всё хожу к остановке. Вдруг от тебя хоть капелька осталась?»':
    '“Dear Asya, it’s been dry here for three days. I keep going back to the stop. What if there’s still a drop of you left?”',
  'В углу две девочки в одинаковых бантах. И одна маленькая кошачья лапа.':
    'Two girls with matching bows in the corner. And one tiny paw print.',
  'На камнях блеснула последняя лужа': 'One last puddle glints on the stones',

  'Дай ещё раз послушать. Вот здесь… динь, динь. Когда у меня будет внучка, я научу её играть.':
    'Let me hear it again. Right there… ding, ding. When I have a granddaughter, I’ll teach her to play it.',
  'А если она всё время будет промахиваться?': 'What if she keeps missing the key?',
  'Я нарисую на клавише смешного кота. А что?': 'I’ll draw a silly cat on it. Why?',
  'У нас на пианино такой есть. Ты его нарисовала, бабушка. Я только теперь поняла.':
    'There’s one on our piano. You drew it, Grandma. I only just figured it out.',
  'Бабушка… А я хорошая?': 'Grandma… Am I a good one?',
  'Ты моя лучшая подруга. В обоих городах.': 'You’re my best friend. In both towns.',
  'Тогда договорились. Я дождусь тебя у кофейни. А кораблик отпустим? Он уже полвека хочет в море.':
    'It’s a deal. I’ll wait for you at the café. Shall we let the boat go? It’s been waiting fifty years to sail out to sea.',

  'Бабушка': 'Grandma',
  'Ну наконец-то. Садись к окну. Я тебе последнюю вишенку оставила.':
    'There you are! Come sit by the window. I saved you the last cherry.',
  'Бабуль, а как ты узнала, что я приду?': 'Grandma, how did you know I’d come?',
  'Утром нашла в луже бумажный кораблик. А на донышке…': 'I found a paper boat in a puddle this morning. And right in the bottom…',
  'Дырочка. Чтобы он видел море.': 'A tiny hole. So it can see the sea.',

  'Догони меня у колеса! Отсюда всё время прямо, мимо остановки.':
    'Race you to the Ferris wheel! Straight ahead, past the tram stop.',
  'Посади косточку в переулке. Дождь сам её польёт.': 'Plant the cherry pit in the lane. The rain will water it.',
  'Смотри, наш снимок унесло ветром! Вон он, справа от колеса.':
    'Look, the wind blew our photo away! There it is, to the right of the wheel.',
  'Ух, как долго ждать! Интересно, кто из нас вырастет выше?':
    'That’s such a long wait! I wonder which of us will grow taller?',
  'Вот здесь, на солнечном месте. Хочу, чтобы из окна кафе были видны цветы.':
    'Right here in the sun. I want to see the blossoms from the café window.',
  'У папы на станции всё чинится одним рычагом. Даже то, что сломается через сто лет.':
    'At Dad’s station, one lever fixes everything. Even things that won’t break for a hundred years.',
  'Если опоздаю к трамваю, оставлю тебе письмо под правой полкой. Только бы труба не лопнула!':
    'If I miss the tram, I’ll leave you a letter under the shelf on the right. I hope the pipe holds!',
  'Рыжий, ты и здесь? Или это твой дедушка?': 'Ginger, you’re here too? Or is that your grandpa?',
  'Тише, я тебя не разбужу. Только погляжу, что там в луже.':
    'Shh, go on sleeping. I just want a peek in that puddle.',

  'Встань в светящиеся круги на воде': 'Stand in the glowing ripples',
  'Дождь кончился': 'The rain has stopped',
  'Пятьдесят лет назад': 'Fifty Years Ago',
  'Настоящее': 'Present Day'
};

function translate(text) {
  if (lang !== 'en' || typeof text !== 'string') return text;
  if (Object.hasOwn(english, text)) return english[text];
  for (const prefix of ['Иди направо • ', 'Иди налево • ', 'В дневнике • ']) {
    if (text.startsWith(prefix)) {
      const title = text.slice(prefix.length);
      return english[prefix] + (english[title] ?? title);
    }
  }
  return text;
}
