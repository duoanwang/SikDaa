"use strict";

const drill = (id, text, answer, meaning, tip) => ({ id, text, answer, meaning, tip });
const convert = (id, meaning, text, answer, choices, tip, alternates = []) =>
  ({ id, text, answer, meaning, choices, tip, alternates });

const basicLessons = [
  {
    id: "aa", label: "aa / a", title: "什么时候打两个 a？", description: "先看 aa 怎么拼，再练只有一个 a 的字。",
    rules: [
      {
        title: "aa 可以直接收尾",
        body: "「打」的韵母是 aa，所以先打 d，再连打两个 a。读起来是一个音节，键盘上要打两个 a。",
        examples: [["打", "d + aa = daa"], ["沙", "s + aa = saa"]]
      },
      {
        title: "后面有字母，也要分清 aa 和 a",
        body: "遇到韵尾，一样要留意前面有几个 a。比如「拍」和「黑」都以 k 收尾，但「拍」有两个 a，「黑」只有一个。",
        examples: [["拍", "p + aa + k = paak"], ["黑", "h + a + k = hak"]]
      }
    ],
    items: [
      drill("tea", "茶", "caa", "喝茶的「茶」", "留意韵母跟「打」一样。"),
      drill("1", "白", "baak", "白色的「白」", "想想「拍」里 k 前面有几个 a。"),
      drill("2", "一", "jat", "数字一", "这个字跟「黑」一样，只打一个 a。最后以 t 收尾。"),
      drill("faan", "返", "faan", "粤语里「返學」就是「上学」", "这个字有两个 a，记得把 n 也打上。")
    ]
  },
  {
    id: "ng", label: "ng / j", title: "认清 ng 和 j 的用法", description: "练习 ng 开头的字，再看看粤拼的 j 怎么用。",
    rules: [
      {
        title: "ng 可以出现在字头",
        body: "普通话拼音里，ng 出现在韵母末尾，比如「帮」的 bang。粤拼里，ng 也能放在开头，有时甚至能自己成一个音节，就像「唔」只用一个 m。",
        examples: [["牙", "ng + aa = ngaa"], ["唔", "m"]]
      },
      {
        title: "粤拼的 j 听起来像普通话拼音的 y",
        body: "别把粤拼的 j 当成普通话「鸡」的 j。粤语「也」开头的音更像普通话「也」的 y，写粤拼时用 j。",
        examples: [["也", "j + aa = jaa"], ["以", "j + i = ji"]]
      }
    ],
    items: [
      drill("0", "我", "ngo", "「我」和「你」的「我」", "先想「牙」的开头，再想「我」的韵母。"),
      drill("1", "五", "ng", "数字五", "用「牙」开头的那个鼻音就够了，后面不用补元音。"),
      drill("2", "有", "jau", "「有没有」的「有」", "开头听起来像普通话拼音的 y。换成粤拼时，该打哪个字母？"),
      drill("3", "我有", "ngo jau", "比如「我有时间」", "分成两个字来拼。一个字用鼻音开头，另一个用上刚学的 j。")
    ]
  },
  {
    id: "ends", label: "-p / -t / -k", title: "别漏掉最后一个字母", description: "认识粤拼的 p、t、k 韵尾。",
    rules: [
      {
        title: "听着像突然收住，拼写时要带上韵尾",
        body: "粤语有些字会用 p、t 或 k 收尾。普通话拼音里没有这三种韵尾，打粤拼时容易漏掉。",
        examples: [["入", "j + a + p = jap"], ["出", "c + eo + t = ceot"], ["屋", "u + k = uk"]]
      }
    ],
    items: [
      drill("0", "十", "sap", "数字十", "「十」跟「入」用同一个韵尾。"),
      drill("1", "八", "baat", "数字八", "跟「出」一样以 t 收尾。前面是一个 a 还是两个？"),
      drill("2", "食", "sik", "普通话的「吃」", "想想「屋」是用哪个字母收尾的。"),
      drill("3", "食飯", "sik faan", "吃饭", "这两个字的韵尾不一样。「食」以 k 收尾，「飯」以 n 收尾。")
    ]
  },
  {
    id: "daily", label: "日常用词", title: "把常用词换成粤语", description: "学会粤语里的否定和指代，再把它们打出来。",
    rules: [
      {
        title: "「不」常用「唔」，「没有」用「冇」",
        body: "「不去」是「唔去」。「唔」常放在动词前面，粤拼只打一个 m。说「没有」时用「冇」，比如「没时间」可以说「冇時間」。",
        examples: [["唔去", "m heoi"], ["冇時間", "mou si gaan"]]
      },
      {
        title: "说「这……」时，可以用「呢」",
        body: "指离自己近的东西，用「呢」。说「这本书」，把「这」换成「呢」，后面照样带上量词。",
        examples: [["呢本書", "ni bun syu"], ["嗰本書", "go bun syu"]]
      },
      {
        title: "分清「係」和「喺」",
        body: "「係」相当于「是」，「喺」相当于「在」。两字的声调不同，但这套练习只打字母，所以都输入 hai。",
        examples: [["係我", "hai ngo"], ["喺屋企", "hai uk kei"]]
      }
    ],
    items: [
      convert("0", "不是", "唔係", "m hai", ["唔係", "未係", "唔使"], "先打表示「不」的字。它自己就是一个音节。"),
      convert("mou-money", "没钱", "冇錢", "mou cin", ["有錢", "冇錢", "借錢"], "先想「没」用哪个粤语字。「錢」的韵尾是 n。"),
      convert("2", "这个", "呢個", "ni go", ["嗰個", "邊個", "呢個"], "想想「呢本書」的第一个字怎么打。", ["nei go"]),
      convert("3", "我不知道", "我唔知", "ngo m zi", ["我唔想", "我唔知", "我唔記得"], "按「我 / 不 / 知道」拆开来拼。「不」对应的那个字只打一个字母。")
    ]
  },
  {
    id: "chat", label: "聊天短句", title: "打几句聊天常用的话", description: "练习问地点、道谢，还有怎么问「吃饭了吗」。",
    rules: [
      {
        title: "问地点，用「邊度」",
        body: "粤语里「哪里」常说「邊度」。「喺」表示「在」。把它们放在一起，「喺邊度」就是「在哪里」。",
        examples: [["邊度等？", "bin dou dang"], ["我喺樓下。", "ngo hai lau haa"]]
      },
      {
        title: "「唔該」和「多謝」都能道谢",
        body: "别人顺手帮你一下，比如扶门、递东西，通常说「唔該」。收到礼物或被人夸赞，常说「多謝」。",
        examples: [["唔該晒", "m goi saai"], ["好多謝你", "hou do ze nei"]]
      },
      {
        title: "问「做了没」，可以把「未」放在句尾",
        body: "「咗」可以接在动词后面，表示动作已经发生。想问对方做过没有，就在句尾加「未」。",
        examples: [["你睇咗未？", "nei tai zo mei"]]
      }
    ],
    items: [
      convert("0", "你在哪儿？", "你喺邊度？", "nei hai bin dou", ["你去邊度？", "你喺邊度？", "你住邊度？"], "先拆成「你 / 在 / 哪里」三部分。「哪里」在粤语里要打两个音节。"),
      convert("1", "谢谢！（别人帮你扶住门）", "唔該", "m goi", ["唔使", "唔該", "唔緊要"], "第一个字用一个鼻音就能拼出来，不用加元音。"),
      convert("2", "谢谢！（收到礼物）", "多謝", "do ze", ["多謝", "好耐冇見", "唔使客氣"], "「謝」在粤拼里以 z 开头。"),
      convert("3", "你吃饭了吗？", "你食咗飯未？", "nei sik zo faan mei", ["你食咗飯未？", "你想食乜嘢？", "你去邊度食飯？"], "句尾用「未」。再检查一下，「咗」有没有放在「食」后面？")
    ]
  }
];

const scene = (id, context, meaning, text, answer, tip, alternates = []) =>
  ({ id, context, meaning, text, answer, tip, alternates });

const advancedLessons = [
  {
    id: "long-sentences", label: "长句拆解", title: "把一整句拆成几小段",
    description: "练习「如果……就……」「先……再……」和转折句。",
    rules: [
      {
        title: "先找连接词，再拼前后两段",
        body: "碰到长句，先找「如果」「就」「再」这些词。把句子拆开，一段一段打，比较不容易漏字。",
        examples: [["如果你得閒", "jyu gwo nei dak haan"], ["就過嚟坐陣啦", "zau gwo lai co zan la"]]
      },
      {
        title: "「先」放在哪儿，意思会变",
        body: "「先食飯」是先做这件事。「食完飯先傾」是等吃完之后才聊。看到「先」，先看看它前面有没有一个已经要做完的动作。",
        examples: [["先食飯，再傾", "sin sik faan zoi king"], ["食完飯先傾", "sik jyun faan sin king"]]
      }
    ],
    items: [
      scene("deadline", "同学怕今天来不及交作业，你告诉他可以明天交。", "如果你来不及，就明天再交吧。",
        "如果你趕唔切，就聽日先交啦。", "jyu gwo nei gon m cit zau ting jat sin gaau la",
        "以「就」为界分两段。「趕唔切」就是来不及，中间别漏了「唔」。"),
      scene("wallet", "跟朋友说起出门后才发现没带钱包。", "我本来打算坐车，谁知走到半路才发现没带钱包。",
        "我本來諗住搭車，點知行到半路先發現冇帶銀包。", "ngo bun loi nam zyu daap ce dim zi haang dou bun lou sin faat jin mou daai ngan baau",
        "试着拆成「本来打算 / 谁知 / 才发现」三段。「點知」带出意外发生的事。"),
      scene("talk-later", "你手上还有事，想请对方等你忙完再聊。", "等我做完手头的事，再跟你慢慢说。",
        "等我做埋手頭上嘅嘢，再同你慢慢講。", "dang ngo zou maai sau tau soeng ge je zoi tung nei maan maan gong",
        "「做埋」指把剩下的也做完。「嘅嘢」要打两个音节。"),
      scene("rain", "朋友担心下雨后见不到你，你答应会等。", "就算下雨，我也会在这里等你。",
        "就算落雨，我都會喺度等你。", "zau syun lok jyu ngo dou wui hai dou dang nei",
        "以逗号拆成两段。粤语常用「落雨」，「落」的尾音是 k。")
    ]
  },
  {
    id: "everyday", label: "生活场景", title: "点单、改时间、请人帮忙",
    description: "练几句到了店里、约见面或请人帮忙能直接用的话。",
    rules: [
      {
        title: "点单时，想去掉什么可以说「走……」",
        body: "「走冰」是不要冰，「走甜」是不要加糖或糖浆。想留一点甜味，可以说「少甜」。点单时，前面加一句「唔該」很自然。",
        examples: [["唔該，杯嘢走冰。", "m goi bui je zau bing"], ["少甜，唔該。", "siu tim m goi"]]
      },
      {
        title: "用「可唔可以」商量，用「方唔方便」开口请人帮忙",
        body: "这两种问法都把「唔」放在中间。「少少」就是一点点，放在「遲」后面就是稍微晚一点。",
        examples: [["我可唔可以坐呢度？", "ngo ho m ho ji co ni dou"], ["你方唔方便聽電話？", "nei fong m fong bin teng din waa"]]
      }
    ],
    items: [
      scene("lemon-tea", "在茶餐厅，你想点一杯不加糖的冰柠檬茶。", "麻烦给我一杯冰柠檬茶，不加糖。",
        "唔該，我想要杯凍檸茶，走甜。", "m goi ngo soeng jiu bui dung ning caa zau tim",
        "按「招呼店员 / 饮品 / 甜度」来拼。饮品先打「凍」，再打「檸茶」。"),
      scene("arrive-late", "赴约路上有点耽搁，你想问能不能稍晚一点到。", "我可以晚一点再到吗？",
        "我可唔可以遲少少先到？", "ngo ho m ho ji ci siu siu sin dou",
        "「可唔可以」里有两个「可」。「少少」也要打两遍。"),
      scene("take-a-look", "你想请同学帮你看一下刚写的东西。", "你方便帮我看一下吗？",
        "你方唔方便幫我睇一睇？", "nei fong m fong bin bong ngo tai jat tai",
        "先拼「方唔方便」，再拼请对方做的事。「睇一睇」中间的「一」以 t 收尾。"),
      scene("checkout-bag", "结账时，店员问：「你使唔使袋？」", "不用了，我自己有袋子。",
        "唔使啦，我自己有袋。", "m sai la ngo zi gei jau doi",
        "先回应要不要，再说明自己有带。「袋」以 d 开头。")
    ]
  },
  {
    id: "screen-dialogue", label: "影视对白 · 原创", title: "从语气看懂对白里的意思",
    description: "练角色争执、解释和回忆时常用的句式。",
    rules: [
      {
        title: "「咩」放在句尾，可以带出反问",
        body: "原本像在陈述的话，加上「咩」就可能变成反问。比如「你仲信佢咩？」听起来是在质疑对方怎么还相信那个人。",
        examples: [["你仲信佢咩？", "nei zung seon keoi me"]]
      },
      {
        title: "两次否定放在一起，可以先澄清再解释",
        body: "「我唔係唔想去」是说自己并非不愿意去。后面接「我係……」，就能说出真正的原因。",
        examples: [["我唔係唔想去，我係行唔開。", "ngo m hai m soeng heoi ngo hai haang m hoi"]]
      }
    ],
    items: [
      scene("silence", "双人戏里，一个角色发现朋友有事瞒着自己。", "你以为不说话，我就不知道吗？",
        "你以為唔出聲，我就唔知咩？", "nei ji wai m ceot seng ngo zau m zi me",
        "前半句说对方以为能瞒过去，后半句反问。留意句尾「咩」的作用。"),
      scene("explain", "朋友问：「你點解乜都唔同我講？」", "我不是不想说，我是不知道怎么开口。",
        "我唔係唔想講，我係唔知點開口。", "ngo m hai m soeng gong ngo hai m zi dim hoi hau",
        "前半句有两个「唔」，后半句用「我係」带出真正的原因。"),
      scene("first-meeting", "两人路过曾经来过的街区，其中一人想起第一次见面。", "你还记得我们第一次见面是在哪里吗？",
        "你仲記唔記得，我哋第一次見面喺邊度？", "nei zung gei m gei dak ngo dei dai jat ci gin min hai bin dou",
        "先拼「还记不记得」，接着拼「我们第一次见面的地点」。这里表示地点用「喺」。"),
      scene("walk-alone", "角色刚吵完架，想一个人走一会儿。", "你别跟着我，让我自己走一会儿。",
        "你唔好跟住我，等我自己行一陣。", "nei m hou gan zyu ngo dang ngo zi gei haang jat zan",
        "「唔好」用来劝阻对方。「一陣」在这里是「一会儿」。")
    ]
  },
  {
    id: "lyric-writing", label: "歌词练习 · 原创", title: "把歌词里的口语打出来",
    description: "用原创粤语歌词片段练叠词、对句和跨行拼写。",
    rules: [
      {
        title: "叠词和语气词都算一个音节",
        body: "歌词里的「一點點」要照着打两个「點」。换行时也可以用空格隔开，跟平常打句子一样。",
        examples: [["夜色一點點淡落嚟", "je sik jat dim dim daam lok lai"]]
      },
      {
        title: "对句可以按意思分开打",
        body: "像「明明……，偏偏……」这种写法，前一句说心里怎么想，后一句说结果偏偏相反。先看清两句的关系，再逐段拼写。",
        examples: [["明明想講清楚，偏偏又講唔出", "ming ming soeng gong cing co pin pin jau gong m ceot"]]
      }
    ],
    items: [
      scene("streetlights", "原创歌词片段 · 夜里的街道", "路灯一盏盏熄灭，心里还是不想睡。",
        "街燈一盞盞熄咗，個心仲未想瞓。", "gaai dang jat zaan zaan sik zo go sam zung mei soeng fan",
        "「一盞盞」是一个「一」加两个「盞」。「熄咗」写的是灯已经熄了。"),
      scene("wind", "原创歌词片段 · 有些话留在心里", "我把想说的话，藏在今晚的风里。",
        "我將想講嘅嘢，收埋喺今晚嘅風入面。", "ngo zoeng soeng gong ge je sau maai hai gam maan ge fung jap min",
        "逗号前是「想说的话」，逗号后是藏在哪里。两段里都用了「嘅」。"),
      scene("two-steps", "原创歌词片段 · 想靠近又犹豫", "明明想走近一点，偏偏又后退两步。",
        "明明想行近啲，偏偏又退後兩步。", "ming ming soeng haang gan di pin pin jau teoi hau loeng bou",
        "「明明」和「偏偏」都要把同一个音节打两次。「啲」在这里表示「一点」。",
        ["ming ming soeng haang kan di pin pin jau teoi hau loeng bou"]),
      scene("until-dawn", "原创歌词片段 · 在无人听见的夜里唱歌", "即使你听不到，我也想一直唱到天亮。",
        "就算你聽唔到，我都想唱到天光。", "zau syun nei teng m dou ngo dou soeng coeng dou tin gwong",
        "前半句是「就算……」，后半句是「我也……」。「天光」就是天亮。",
        ["zau syun nei ting m dou ngo dou soeng coeng dou tin gwong"])
    ]
  }
];

const lessonGroups = [
  { id: "basic", title: "基础课程", lessons: basicLessons },
  { id: "advanced", title: "进阶课程", lessons: advancedLessons }
];
