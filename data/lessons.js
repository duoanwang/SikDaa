"use strict";

const drill = (id, text, answer, meaning, tip) => ({ id, text, answer, meaning, tip });
const convert = (id, meaning, text, answer, choices, tip, alternates = []) =>
  ({ id, text, answer, meaning, choices, tip, alternates });

const jyutpingGuide = "https://jyutping.org/cmn/learn/";

const basicLessons = [
  {
    id: "spelling-starts", label: "j / yu / gw / kw", title: "熟悉的声音，换一种写法",
    description: "从普通话拼音出发，学粤拼里几组容易写错的字母。",
    rules: [
      {
        title: "普通话拼音用 y 的那个开头，粤拼写 j",
        body: "普通话拼音「夜」的 y，和粤语「夜」开头的音接近。粤拼用 j 表示这个开头，记得换字母。",
        examples: [["夜", "j + e = je"]]
      },
      {
        title: "像 ü 的韵母写 yu",
        body: "yu 一起表示一个元音。前面已经有声母，yu 里的 y 也要打出来。要是声母是 j，就把 j 和 yu 连着打。",
        examples: [["豬", "z + yu = zyu"], ["雨", "j + yu = jyu"]]
      },
      {
        title: "带圆唇的 g、k 开头，写 gw、kw",
        body: "起音时如果嘴唇先拢圆，粤拼会在 g 或 k 后面写 w。普通的 g、k 开头就不加 w。",
        examples: [["廣", "gw + ong = gwong"], ["狂", "kw + ong = kwong"], ["古", "g + u = gu"]]
      }
    ],
    items: [
      drill("also", "以", "ji", "「可以」的「以」", "开头用粤拼里的 j。"),
      drill("book", "書", "syu", "一本书", "开头是 s。后面的元音用两个字母表示。"),
      drill("month", "月", "jyut", "月份的「月」", "先分出声母 j。韵母像「雨」的韵母，最后再加一个 t。"),
      drill("fruit", "果", "gwo", "「水果」的「果」", "留意开头有没有圆唇音。"),
      drill("span", "跨", "kwaa", "「跨过」的「跨」", "开头是带圆唇音的 k。后面的 a 要打两次。")
    ]
  },
  {
    id: "spelling-finals", label: "ung / ong / aau", title: "把常见的韵母拼对",
    description: "分清 ung 和 ong，顺手记住 aau 的最后一个字母。",
    rules: [
      {
        title: "熟悉的 ong 音，粤拼通常写 ung",
        body: "如果听到接近普通话拼音 ong 的音，粤拼里用 ung。粤拼也有 ong，像「江」，它的元音要更开一些。",
        examples: [["公", "g + ung = gung"], ["江", "g + ong = gong"]]
      },
      {
        title: "接近普通话 ao 的音，粤拼写 aau",
        body: "打到最后记得用 u 收尾。aa 要保留，所以三个字母依次是 a、a、u。",
        examples: [["包", "b + aau = baau"]]
      }
    ],
    items: [
      drill("middle", "中", "zung", "「中间」的「中」", "韵母跟「公」一样。"),
      drill("talk", "講", "gong", "「讲话」的「讲」", "和「江」的粤拼相同，声调在这里可以略过。"),
      drill("teach", "教", "gaau", "教人做事的「教」", "两个 a 都要打，末尾用 u。"),
      drill("school", "學校", "hok haau", "上学的地方", "「學」用 k 收尾，「校」用 u 收尾。")
    ]
  },
  {
    id: "aa", label: "aa / a", title: "什么时候打两个 a？", description: "先看 aa 怎么拼，再练只有一个 a 的字。",
    rules: [
      {
        title: "aa 可以直接收尾",
        body: "粤拼 aa 的元音接近普通话拼音的 a。「打」先打 d，再连打两个 a。两个 a 写的是同一个元音。",
        examples: [["打", "d + aa = daa"], ["沙", "s + aa = saa"]]
      },
      {
        title: "后面有字母，也要分清 aa 和 a",
        body: "粤拼里的 a 是另一个元音。接韵尾时，可以对照着记。「拍」和「黑」都以 k 收尾，但「拍」有两个 a，「黑」只有一个。",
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
    id: "vowels", label: "eo / oe / e / i / ui / o", title: "几组容易看错的元音",
    description: "把 eo、oe 的顺序记清，再看看熟悉的字母在粤拼里怎么读。",
    rules: [
      {
        title: "eo 和 oe 是两种写法，也代表不同的音",
        body: "eo 和 oe 都没有直接对应的普通话韵母。先记常见搭配：ceot 里的顺序是 e、o；hoeng 里的顺序是 o、e。",
        examples: [["出", "c + eot = ceot"], ["香", "h + oeng = hoeng"]]
      },
      {
        title: "e、i 不能全照普通话拼音来读",
        body: "粤拼的 e 接近普通话「些」后半部分的元音。「知」的粤拼 zi 里，i 接近「衣」的元音；到了 ik、ing，元音和「衣」不完全一样。",
        examples: [["寫", "s + e = se"], ["知", "z + i = zi"], ["識", "s + ik = sik"]]
      },
      {
        title: "ui、o 就按写出来的字母理解",
        body: "普通话拼音会用 ui 缩写 uei，粤拼的 ui 没有省略 e。粤拼的 bo 也不用展开成 buo。",
        examples: [["杯", "b + ui = bui"], ["波", "b + o = bo"]]
      }
    ],
    items: [
      drill("trust", "信", "seon", "「相信」的「信」", "韵母的开头先打 e，再打 o。"),
      drill("think", "想", "soeng", "「想办法」的「想」", "韵母跟「香」一样。"),
      drill("borrow", "借", "ze", "借东西的「借」", "韵母跟「寫」一样，开头换成 z。"),
      drill("star", "星", "sing", "天上的星星", "用 i 加鼻音韵尾 ng。"),
      drill("back", "背", "bui", "「后背」的「背」", "韵母跟「杯」一样，中间不用加 e。"),
      drill("song", "歌", "go", "唱歌的「歌」", "韵母跟「波」一样。")
    ]
  },
  {
    id: "ng", label: "ng / m / n", title: "鼻音放在开头还是末尾？", description: "练习 ng 开头、单独成音节的鼻音，以及 m、n、ng 韵尾。",
    rules: [
      {
        title: "ng 可以出现在字头",
        body: "普通话拼音里，ng 出现在韵母末尾，比如「帮」的 bang。粤拼里，ng 也能放在开头，有时甚至能自己成一个音节，就像「唔」只用一个 m。",
        examples: [["牙", "ng + aa = ngaa"], ["唔", "m"]]
      },
      {
        title: "末尾的 m、n、ng 要分开拼",
        body: "普通话拼音已有 n 和 ng 两种鼻音韵尾，粤拼还多一个 m。读到最后双唇合起来，就留意是不是要用 m。",
        examples: [["金", "g + am = gam"], ["根", "g + an = gan"], ["更", "g + ang = gang"]]
      }
    ],
    items: [
      drill("0", "我", "ngo", "「我」和「你」的「我」", "先想「牙」的开头，再想「我」的韵母。"),
      drill("1", "五", "ng", "数字五", "用「牙」开头的那个鼻音就够了，后面不用补元音。"),
      drill("2", "有", "jau", "「有没有」的「有」", "开头听起来像普通话拼音的 y。换成粤拼时，该打哪个字母？"),
      drill("3", "我有", "ngo jau", "比如「我有时间」", "分成两个字来拼。一个字用鼻音开头，另一个用前面学过的 j。"),
      drill("heart", "心", "sam", "心情的「心」", "最后收音时双唇合起来。"),
      drill("new", "新", "san", "「新旧」的「新」", "用前鼻音 n 收尾。"),
      drill("born", "生", "saang", "生日的「生」", "跟「新」的韵尾不一样。用 ng 收尾，前面还要打两个 a。")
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

const excerpt = (id, context, meaning, text, answer, tip, source) =>
  ({ ...scene(id, context, meaning, text, answer, tip), source });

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
    id: "screen-excerpts", label: "港片与港剧", title: "用真实台词练粤语语气",
    description: "选取香港电影和电视剧中的短对白，练习反问和短句停顿。",
    rules: [
      {
        title: "「有咩分別」常用来反问",
        body: "「咩」放在「分別」前面，相当于「什么」。和「呀」搭配时，整句可以是在反问，不一定真的在等对方回答。",
        examples: [["咩", "me"], ["分別", "fan bit"]]
      },
      {
        title: "「使乜」常表达「何必」",
        body: "想说「何必在意」，粤语会用「使乜……」。句子里遇到「除非」，则可以停一下，把后面的例外条件单独拼。",
        examples: [["使乜", "sai mat"], ["除非", "ceoi fei"]]
      }
    ],
    items: [
      excerpt("shaolin", "电影《少林足球》", "跟一条咸鱼有什么区别呢？",
        "同條鹹魚有咩分別呀？", "tung tiu haam jyu jau me fan bit aa",
        "先拼「跟一条咸鱼」，再拼反问。「鹹」用 m 收尾，「魚」的声母是 j。",
        "https://imhs.bokss.org.hk/en/node/255"),
      excerpt("table-for-six", "电影《飯戲攻心》", "何必在意别人怎么看？",
        "使乜理人點睇", "sai mat lei jan dim tai",
        "先分出表示「何必」的两个字，再拼「别人怎么看」。留意「點」用 m 收尾。",
        "https://imhs.bokss.org.hk/en/node/255"),
      excerpt("heart-of-greed", "电视剧《溏心風暴3》", "一定是，除非不是！",
        "一定係，除非唔係！", "jat ding hai ceoi fei m hai",
        "用逗号分成前后两段。「係」出现了两次。",
        "https://www.hk01.com/即時娛樂/103882/溏心風暴3-李司棋要與時並進講潮語-夏雨未夠喉-想拍第4輯")
    ]
  },
  {
    id: "song-excerpts", label: "真实粤语歌", title: "从粤语歌里练几个词组",
    description: "用真实粤语歌的短歌词摘句练拼写，对照词义来打字。",
    rules: [
      {
        title: "听歌容易把字连起来，打字可以按词来拆",
        body: "先认出一组意思连在一起的字，再逐个拼。写粤拼时，每个字还是一个音节。比如「追趕」可以分成「追」和「趕」。",
        examples: [["追", "zeoi"], ["趕", "gon"]]
      },
      {
        title: "带粤语用词的歌词，可以顺便记词义",
        body: "「風褸」是挡风穿的外套。「褸」和「柳」在粤拼里都有 au 韵母。遇到这类词，先知道说的是什么，再留意韵母。",
        examples: [["褸", "lau"], ["柳", "lau"]]
      }
    ],
    items: [
      excerpt("beyond", "Beyond《海闊天空》", "在风雨里追赶。",
        "風雨裏追趕", "fung jyu leoi zeoi gon",
        "先拆成「風雨裏」和动作。留意「裏」和「追」都用 eoi。",
        "https://www.douyin.com/qishui/song/7463457406203955217"),
      excerpt("fuji", "陈奕迅《富士山下》", "这件风衣。",
        "這風褸", "ze fung lau",
        "先拼指示词「這」，再拼衣物名称。「風」以 ng 收尾。",
        "https://www.douyin.com/qishui/song/6732660431615166466"),
      excerpt("wedding-cards", "谢安琪《囍帖街》", "冰箱和两份红茶。",
        "雪櫃及兩份紅茶", "syut gwai kap loeng fan hung caa",
        "先拼粤语里说的「冰箱」，再拼后面的数量和饮品。「櫃」的开头带 w。",
        "https://www.douyin.com/qishui/song/7259931187035064321")
    ]
  }
];

const lessonGroups = [
  { id: "basic", title: "基础课程", lessons: basicLessons, source: jyutpingGuide },
  { id: "advanced", title: "进阶课程", lessons: advancedLessons }
];
