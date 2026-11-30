const pairs = [
  {
    slug: 'remember', verb: 'remember', ru: 'помнить',
    ing: { form: 'locking', meaning: 'Помнить сам момент', en: 'I remember locking the door.', highlight: 'locking', ru: 'Я помню, как запер дверь.' },
    to: { form: 'to lock', meaning: 'Вспомнить, что нужно сделать', en: 'Did you remember to lock the door?', highlight: 'to lock', ru: 'Ты не забыл запереть дверь?' },
    quiz: { scene: 'Я до сих пор помню, как положил билет в сумку.', gap: 'I remember ___ the ticket in my bag.', options: ['putting', 'to put'], correct: 0, why: 'Билет уже в сумке. Ты вспоминаешь момент, когда положил его туда.' }
  },
  {
    slug: 'stop', verb: 'stop', ru: 'останавливаться',
    ing: { form: 'talking', meaning: 'Прекратить действие', en: 'He stopped talking to me.', highlight: 'talking', ru: 'Он перестал со мной разговаривать.' },
    to: { form: 'to talk', meaning: 'Остановиться ради чего-то', en: 'He stopped to talk to me.', highlight: 'to talk', ru: 'Он остановился, чтобы со мной поговорить.' },
    quiz: { scene: 'По дороге мы сделали остановку, чтобы купить воды.', gap: 'We stopped ___ some water.', options: ['buying', 'to buy'], correct: 1, why: 'Покупка воды была целью остановки. Инфинитив отвечает на вопрос «зачем?».' }
  },
  {
    slug: 'try', verb: 'try', ru: 'пробовать',
    ing: { form: 'opening', meaning: 'Проверить, поможет ли способ', en: "It's hot. Try opening the window.", highlight: 'opening', ru: 'Жарко. Попробуй открыть окно, может, станет прохладнее.' },
    to: { form: 'to open', meaning: 'Попытаться сделать', en: 'The window is stuck. Try to open it.', highlight: 'to open', ru: 'Окно заклинило. Попытайся его открыть.' },
    quiz: { scene: 'Экран завис. Ты предлагаешь перезапуск как возможное решение.', gap: 'Try ___ the app. That might help.', options: ['restarting', 'to restart'], correct: 0, why: 'Ты предлагаешь проверить один способ решения проблемы. Так используют try + -ing.' }
  },
  {
    slug: 'forget', verb: 'forget', ru: 'забывать',
    ing: { form: 'holding', meaning: 'Забыть то, что пережил', en: "I'll never forget holding my daughter for the first time.", highlight: 'holding', ru: 'Я никогда не забуду, как впервые держал дочь на руках.' },
    to: { form: 'to send', meaning: 'Забыть сделать', en: 'I forgot to send the referral.', highlight: 'to send', ru: 'Я забыл отправить направление.' },
    quiz: { scene: 'Ты собирался отправить письмо, но оно так и осталось в черновиках.', gap: 'I forgot ___ the email.', options: ['sending', 'to send'], correct: 1, why: 'Ты забыл о задаче, поэтому письмо осталось в черновиках. Для невыполненного действия подходит forget to do.' }
  },
  {
    slug: 'regret', verb: 'regret', ru: 'сожалеть',
    ing: { form: 'telling', meaning: 'Жалеть о сделанном', en: 'I regret telling him about it.', highlight: 'telling', ru: 'Я жалею, что рассказал ему об этом.' },
    to: { form: 'to say', meaning: 'С сожалением сообщать', en: 'I regret to say that we have no free beds.', highlight: 'to say', ru: 'С сожалением сообщаю, что у нас нет свободных коек.' },
    quiz: { scene: 'Ты ушёл с праздника рано и теперь сожалеешь об этом.', gap: 'I regret ___ early.', options: ['to leave', 'leaving'], correct: 1, why: 'Ты жалеешь о своём поступке. Regret + -ing отсылает к тому, что уже произошло.' }
  },
  {
    slug: 'go-on', verb: 'go on', ru: 'продолжать',
    ing: { form: 'working', meaning: 'Продолжать то же действие', en: 'She went on working until she was 70.', highlight: 'working', ru: 'Она продолжала работать до семидесяти лет.' },
    to: { form: 'to discuss', meaning: 'Перейти к следующему действию', en: 'He described the method and went on to discuss the results.', highlight: 'to discuss', ru: 'Он описал метод и перешёл к обсуждению результатов.' },
    quiz: { scene: 'Закончив рассказ о книге, она перешла к обсуждению фильма.', gap: 'She went on ___ the film.', options: ['to discuss', 'discussing'], correct: 0, why: 'Книга была первой темой, фильм стал следующей. Переход обозначает go on to do.' }
  },
  {
    slug: 'mean', verb: 'mean', ru: 'означать, намереваться',
    ing: { form: 'working', meaning: 'Влечь за собой', en: 'The new job will mean working at weekends.', highlight: 'working', ru: 'На новой работе придётся работать по выходным.' },
    to: { form: 'to call', meaning: 'Намереваться сделать', en: 'I meant to call you, but I forgot.', highlight: 'to call', ru: 'Я собирался тебе позвонить, но забыл.' },
    quiz: { scene: 'Вчера ты собирался позвонить другу.', gap: 'I meant ___ you yesterday.', options: ['calling', 'to call'], correct: 1, why: 'Ты говоришь о своём намерении. Mean to do означает «собираться что-то сделать».' }
  }
];
