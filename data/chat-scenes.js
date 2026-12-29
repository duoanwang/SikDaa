"use strict";

const incoming = (text, meaning) => ({ text, meaning });
const reply = (id, meaning, answer, choices, correctIndex, tip, variants) => ({
  ...convert(id, meaning, choices[correctIndex], answer, choices, tip),
  variants: variants.map(([text, answer]) => ({ text, answer }))
});

const chatScenes = [
  {
    id: "meet", title: "约见面", description: "朋友在餐厅等你。",
    opening: incoming("你到咗未呀？", "你到了吗？"),
    branches: [
      {
        first: reply("on-my-way", "我正在过来，还有五分钟。", "ngo lai gan zung jau ng fan zung",
          ["我嚟緊，仲有五分鐘。", "我到咗喇，你喺邊？"], 0, "「緊」拼 gan。「五」是一个鼻音音节 ng。", [
            ["我而家嚟緊，仲有五分鐘。", "ngo ji gaa lai gan zung jau ng fan zung"],
            ["我嚟緊，仲有五分鐘就到。", "ngo lai gan zung jau ng fan zung zau dou"]
          ]),
        incoming: incoming("好呀，我哋等你。", "好啊，我们等你。"),
        second: reply("order-first", "你们先点吃的吧。", "nei dei giu je sik sin",
          ["你哋等我先。", "你哋叫嘢食先。"], 1, "「叫嘢食」就是点吃的。这里把「先」放在句尾。", [
            ["你哋先叫嘢食啦。", "nei dei sin giu je sik laa"],
            ["你哋叫嘢食先啦。", "nei dei giu je sik sin laa"]
          ]),
        closing: incoming("得，我哋叫住先。", "好，我们先点着。")
      },
      {
        first: reply("arrived", "我到了，你在哪儿？", "ngo dou zo laa nei hai bin",
          ["我嚟緊，仲有五分鐘。", "我到咗喇，你喺邊？"], 1, "「到咗」表示已经到了。「喇」打 laa。", [
            ["我到咗呀，你喺邊度？", "ngo dou zo aa nei hai bin dou"],
            ["我到喇，你喺邊度呀？", "ngo dou laa nei hai bin dou aa"]
          ]),
        incoming: incoming("我哋坐窗口嗰張枱。", "我们坐在窗边那张桌子。"),
        second: reply("see-you", "我看到你们了，现在过来。", "ngo gin dou nei dei laa ji gaa gwo lai",
          ["我見到你哋喇，而家過嚟。", "我仲喺出面，等我吓。"], 0, "「見到」连在一起是看见。「而家」就是现在。", [
            ["我見到你哋喇，我而家過嚟。", "ngo gin dou nei dei laa ngo ji gaa gwo lai"],
            ["見到你哋喇，我而家行過嚟。", "gin dou nei dei laa ngo ji gaa haang gwo lai"]
          ]),
        closing: incoming("好，我幫你留咗位。", "好，我给你留了座。")
      }
    ],
    takeaway: "「嚟緊」表示正在过来，「仲有」表示还有。「到咗」表示已经到了。",
    transferContext: "上课前，同学问你到哪儿了。",
    transfer: reply("class-in-two", "我正在过来，还有两分钟。", "ngo lai gan zung jau loeng fan zung",
      ["我嚟緊，仲有五分鐘。", "我嚟緊，仲有兩分鐘。"], 1, "把「五」换成「兩」，粤拼是 loeng。", [
        ["我而家嚟緊，仲有兩分鐘。", "ngo ji gaa lai gan zung jau loeng fan zung"],
        ["我嚟緊，仲有兩分鐘就到。", "ngo lai gan zung jau loeng fan zung zau dou"]
      ])
  },
  {
    id: "milk-tea", title: "点奶茶", description: "在茶餐厅点一杯奶茶。",
    opening: incoming("飲啲乜嘢呀？", "想喝点什么？"),
    branches: [
      {
        first: reply("iced", "麻烦来一杯冰奶茶。", "m goi jat bui dung naai caa",
          ["唔該，一杯熱奶茶。", "唔該，一杯凍奶茶。"], 1, "「凍」打 dung，放在饮品名称前面。", [
            ["一杯凍奶茶，唔該。", "jat bui dung naai caa m goi"],
            ["唔該，我要杯凍奶茶。", "m goi ngo jiu bui dung naai caa"]
          ]),
        incoming: incoming("要唔要走冰呀？", "要去冰吗？"),
        second: reply("no-ice", "要去冰，麻烦了。", "zau bing m goi",
          ["走冰，唔該。", "少甜，唔該。"], 0, "「走冰」是去冰，「少甜」是少放糖。", [
            ["唔該，走冰。", "m goi zau bing"],
            ["唔該，唔使加冰。", "m goi m sai gaa bing"]
          ]),
        closing: incoming("好，一杯凍奶茶走冰。", "好，一杯冰奶茶去冰。")
      },
      {
        first: reply("hot", "麻烦来一杯热奶茶。", "m goi jat bui jit naai caa",
          ["唔該，一杯熱奶茶。", "唔該，一杯凍奶茶。"], 0, "「熱」打 jit。", [
            ["一杯熱奶茶，唔該。", "jat bui jit naai caa m goi"],
            ["唔該，我要杯熱奶茶。", "m goi ngo jiu bui jit naai caa"]
          ]),
        incoming: incoming("要唔要少甜呀？", "要少糖吗？"),
        second: reply("less-sugar", "要少糖，麻烦了。", "siu tim m goi",
          ["走甜，唔該。", "少甜，唔該。"], 1, "「少甜」保留一点糖。「甜」用 m 收尾。", [
            ["唔該，少甜。", "m goi siu tim"],
            ["唔該，落少啲糖。", "m goi lok siu di tong"]
          ]),
        closing: incoming("好，一杯熱奶茶少甜。", "好，一杯热奶茶少糖。")
      }
    ],
    takeaway: "饮品前面加「凍」或「熱」。点单时，「走冰」是去冰，「少甜」是少糖。",
    transferContext: "换到咖啡店，你想点一杯冰咖啡。",
    transfer: reply("iced-coffee", "麻烦来一杯冰咖啡，去冰。", "m goi jat bui dung gaa fe zau bing",
      ["唔該，一杯凍咖啡，走冰。", "唔該，一杯熱咖啡，少甜。"], 0, "「咖啡」打 gaa fe，最后加「走冰」。", [
        ["一杯凍咖啡走冰，唔該。", "jat bui dung gaa fe zau bing m goi"],
        ["唔該，我要杯凍咖啡，走冰。", "m goi ngo jiu bui dung gaa fe zau bing"]
      ])
  },
  {
    id: "reschedule", title: "临时改时间", description: "你想跟朋友调整见面时间。",
    opening: incoming("我哋仲係三點見呀？", "我们还是三点见吗？"),
    branches: [
      {
        first: reply("later", "能改到四点吗？", "ho m ho ji goi sei dim",
          ["可唔可以改四點？", "可唔可以改聽日？"], 0, "用「可唔可以」开头。「改」的粤拼是 goi。", [
            ["改做四點得唔得呀？", "goi zou sei dim dak m dak aa"],
            ["可唔可以改到四點先見？", "ho m ho ji goi dou sei dim sin gin"]
          ]),
        incoming: incoming("四點得呀，仲喺原本嗰度見？", "四点可以，还在原来的地方见吗？"),
        second: reply("same-place", "对，在原来的地方见。", "hai jyun bun go dou gin",
          ["係，去第二度。", "係，原本嗰度見。"], 1, "「嗰度」表示那里。用「見」结尾。", [
            ["係呀，仲喺嗰度見。", "hai aa zung hai go dou gin"],
            ["係呀，喺原本嗰度見。", "hai aa hai jyun bun go dou gin"]
          ]),
        closing: incoming("好，四點見。", "好，四点见。")
      },
      {
        first: reply("tomorrow", "能改到明天吗？", "ho m ho ji goi ting jat",
          ["可唔可以改四點？", "可唔可以改聽日？"], 1, "「聽日」就是明天，「日」以 t 收尾。", [
            ["改做聽日得唔得呀？", "goi zou ting jat dak m dak aa"],
            ["可唔可以改到聽日先見？", "ho m ho ji goi dou ting jat sin gin"]
          ]),
        incoming: incoming("得，聽日下晝三點得唔得？", "可以，明天下午三点行吗？"),
        second: reply("confirm-tomorrow", "可以，明天三点见。", "dak ting jat saam dim gin",
          ["得，聽日三點見。", "得，今日三點見。"], 0, "「聽日」是明天，「今日」是今天。", [
            ["好呀，聽日三點見。", "hou aa ting jat saam dim gin"],
            ["得呀，我哋聽日三點見。", "dak aa ngo dei ting jat saam dim gin"]
          ]),
        closing: incoming("好，聽日見。", "好，明天见。")
      }
    ],
    takeaway: "用「可唔可以改……」商量改期。用「得」答应，再重复约好的时间。",
    transferContext: "你要给同学发消息，把小组讨论改到两点。",
    transfer: reply("two-oclock", "能改到两点吗？", "ho m ho ji goi loeng dim",
      ["可唔可以改三點？", "可唔可以改兩點？"], 1, "「兩點」打 loeng dim。", [
        ["改做兩點得唔得呀？", "goi zou loeng dim dak m dak aa"],
        ["可唔可以改到兩點先傾？", "ho m ho ji goi dou loeng dim sin king"]
      ])
  },
  {
    id: "directions", title: "问路", description: "在街上问地铁站的方向，或问怎么走到巴士站。",
    opening: incoming("你好，有咩可以幫你？", "你好，有什么可以帮你？"),
    branches: [
      {
        first: reply("find-mtr", "请问地铁站在哪儿？", "m goi gong tit zaam hai bin dou",
          ["唔該，港鐵站喺邊度？", "唔該，巴士站喺邊度？"], 0, "「港鐵站」就是地铁站。", [
            ["唔該，想問港鐵站喺邊度。", "m goi soeng man gong tit zaam hai bin dou"],
            ["請問港鐵站喺邊度呀？", "cing man gong tit zaam hai bin dou aa"]
          ]),
        incoming: incoming("直行就見到喇。", "直走就能看到了。"),
        second: reply("walk-time", "走过去大概要多久？", "haang gwo heoi daai koi jiu gei noi",
          ["行過去大概要幾耐？", "行過去要唔要過馬路？"], 0, "「幾耐」是多久。", [
            ["行過去要幾耐呀？", "haang gwo heoi jiu gei noi aa"],
            ["大概要行幾耐先到？", "daai koi jiu haang gei noi sin dou"]
          ]),
        closing: incoming("行五分鐘左右就到。", "走五分钟左右就到了。")
      },
      {
        first: reply("find-bus", "请问巴士站在哪儿？", "m goi baa si zaam hai bin dou",
          ["唔該，港鐵站喺邊度？", "唔該，巴士站喺邊度？"], 1, "先拼「巴士」，再拼「站」。", [
            ["想問吓巴士站喺邊度。", "soeng man haa baa si zaam hai bin dou"],
            ["請問巴士站喺邊度呀？", "cing man baa si zaam hai bin dou aa"]
          ]),
        incoming: incoming("喺對面嗰條街。", "在对面那条街。"),
        second: reply("cross-here", "我可以在这里过马路吗？", "ngo ho m ho ji hai ni dou gwo maa lou",
          ["我可唔可以喺嗰度等車？", "我可唔可以喺呢度過馬路？"], 1, "「呢度」是这里，「過馬路」是过马路。", [
            ["可唔可以喺呢度過馬路呀？", "ho m ho ji hai ni dou gwo maa lou aa"],
            ["呢度可唔可以過馬路？", "ni dou ho m ho ji gwo maa lou"]
          ]),
        closing: incoming("前面有斑馬線，喺嗰度過啦。", "前面有斑马线，在那里过吧。")
      }
    ],
    takeaway: "用「喺邊度」问地点，用「行幾耐」问要走多长时间。",
    transferContext: "到了商场，你想知道洗手间在哪里。",
    transfer: reply("find-toilet", "请问洗手间在哪儿？", "m goi sai sau gaan hai bin dou",
      ["唔該，出口喺邊度？", "唔該，洗手間喺邊度？"], 1, "「洗手間」打 sai sau gaan。", [
        ["請問洗手間喺邊度呀？", "cing man sai sau gaan hai bin dou aa"],
        ["唔該，想問洗手間喺邊度。", "m goi soeng man sai sau gaan hai bin dou"]
      ])
  },
  {
    id: "rainy-day", title: "下雨借伞", description: "出门时突然下雨，你想借伞或请朋友等一下。",
    opening: incoming("落雨喇，你帶咗遮未呀？", "下雨了，你带伞了吗？"),
    branches: [
      {
        first: reply("borrow-umbrella", "我没带，可以借我一把伞吗？", "ngo mou daai ho m ho ji ze baa ze bei ngo",
          ["我冇帶，可唔可以借把遮畀我？", "我有帶，等我拎把遮出嚟。"], 0, "「遮」在这里是雨伞，拼 ze。", [
            ["我冇帶遮，可唔可以借一把畀我？", "ngo mou daai ze ho m ho ji ze jat baa bei ngo"],
            ["我冇帶遮，借把遮畀我得唔得？", "ngo mou daai ze ze baa ze bei ngo dak m dak"]
          ]),
        incoming: incoming("得呀，你幾時還畀我？", "可以，你什么时候还给我？"),
        second: reply("return-tomorrow", "我明天还你。", "ngo ting jat waan bei nei",
          ["我聽日還畀你。", "我今日還畀你。"], 0, "这里「還」指归还，打 waan。", [
            ["聽日我還畀你。", "ting jat ngo waan bei nei"],
            ["我聽日還把遮畀你。", "ngo ting jat waan baa ze bei nei"]
          ]),
        closing: incoming("好，畀你啦。", "好，给你。")
      },
      {
        first: reply("get-umbrella", "我带了，等我把伞拿出来。", "ngo jau daai dang ngo ling baa ze ceot lai",
          ["我冇帶，可唔可以借把遮畀我？", "我有帶，等我拎把遮出嚟。"], 1, "「拎」是拿，打 ling。", [
            ["我帶咗，等我拎把遮出嚟。", "ngo daai zo dang ngo ling baa ze ceot lai"],
            ["有呀，等我拎把遮出嚟先。", "jau aa dang ngo ling baa ze ceot lai sin"]
          ]),
        incoming: incoming("好，我喺門口等你。", "好，我在门口等你。"),
        second: reply("wait-here", "你在这里等一下，我马上回来。", "nei hai ni dou dang jat zan ngo zik hak faan lai",
          ["你行先啦，我一陣追上嚟。", "你喺呢度等一陣，我即刻返嚟。"], 1, "「即刻」就是马上，打 zik hak。", [
            ["你喺呢度等吓，我即刻返嚟。", "nei hai ni dou dang haa ngo zik hak faan lai"],
            ["喺呢度等我一陣，我即刻返嚟。", "hai ni dou dang ngo jat zan ngo zik hak faan lai"]
          ]),
        closing: incoming("得，唔使急。", "行，不用急。")
      }
    ],
    takeaway: "用「借……畀我」开口借东西，用「還畀你」说明会归还。",
    transferContext: "手机快没电了，你想借同事的充电线。",
    transfer: reply("borrow-cable", "可以借我一根充电线吗？", "ho m ho ji ze tiu cung din sin bei ngo",
      ["可唔可以借條充電線畀我？", "可唔可以借部電話畀我？"], 0, "「條」是给线用的量词。", [
        ["借條充電線畀我得唔得？", "ze tiu cung din sin bei ngo dak m dak"],
        ["請問可唔可以借條充電線畀我？", "cing man ho m ho ji ze tiu cung din sin bei ngo"]
      ])
  },
  {
    id: "parcel", title: "取快递", description: "在自提点告诉店员你要取件还是寄件。",
    opening: incoming("你好，你係嚟攞件定寄件呀？", "你好，你是来取件还是寄件？"),
    branches: [
      {
        first: reply("pick-up", "我来取包裹。", "ngo lai lo baau gwo",
          ["我嚟攞包裹。", "我想寄個包裹。"], 0, "「攞」是拿，打 lo。", [
            ["我嚟攞件。", "ngo lai lo gin"],
            ["我想攞返我個包裹。", "ngo soeng lo faan ngo go baau gwo"]
          ]),
        incoming: incoming("有冇取件碼呀？", "有取件码吗？"),
        second: reply("show-code", "有，取件码在手机上。", "jau ceoi gin maa hai sau gei dou",
          ["有，取件碼喺手機度。", "冇，我得電話號碼。"], 0, "「取件碼」打 ceoi gin maa。", [
            ["有呀，取件碼喺手機度。", "jau aa ceoi gin maa hai sau gei dou"],
            ["有，我部手機有取件碼。", "jau ngo bou sau gei jau ceoi gin maa"]
          ]),
        closing: incoming("畀我睇吓，我幫你搵。", "给我看一下，我帮你找。")
      },
      {
        first: reply("send-parcel", "我想寄个包裹。", "ngo soeng gei go baau gwo",
          ["我嚟攞包裹。", "我想寄個包裹。"], 1, "「寄」的韵母是 ei。", [
            ["我嚟寄件。", "ngo lai gei gin"],
            ["唔該，我想寄個包裹。", "m goi ngo soeng gei go baau gwo"]
          ]),
        incoming: incoming("好呀，要寄去邊度？", "好啊，要寄到哪里？"),
        second: reply("to-kowloon", "我要寄去九龙。", "ngo jiu gei heoi gau lung",
          ["我要寄去沙田。", "我要寄去九龍。"], 1, "「九龍」打 gau lung。", [
            ["寄去九龍，唔該。", "gei heoi gau lung m goi"],
            ["我想將個包裹寄去九龍。", "ngo soeng zoeng go baau gwo gei heoi gau lung"]
          ]),
        closing: incoming("好，麻煩你填低個地址。", "好，麻烦你填一下地址。")
      }
    ],
    takeaway: "「攞件」是取件，「寄件」是寄包裹。「寄去」后面接目的地。",
    transferContext: "朋友把书落在你家，你想把书寄给他。",
    transfer: reply("send-book", "我想把这本书寄给你。", "ngo soeng gei ni bun syu bei nei",
      ["我想寄呢本書畀你。", "我想借你本書睇。"], 0, "用「寄……畀你」说明寄给谁。", [
        ["我想將呢本書寄畀你。", "ngo soeng zoeng ni bun syu gei bei nei"],
        ["我想寄呢本書畀你呀。", "ngo soeng gei ni bun syu bei nei aa"]
      ])
  },
  {
    id: "clothing", title: "买衣服", description: "在服装店试衣或询问有没有别的颜色。",
    opening: incoming("呢件衫你鍾唔鍾意呀？", "你喜欢这件衣服吗？"),
    branches: [
      {
        first: reply("try-on", "我想试穿一下这件衣服。", "ngo soeng si haa zoek ni gin saam",
          ["我想試吓着呢件衫。", "我想睇吓其他顏色。"], 0, "「着」在试穿的语境里拼 zoek。", [
            ["呢件衫我想試吓。", "ni gin saam ngo soeng si haa"],
            ["我想試吓呢件衫。", "ngo soeng si haa ni gin saam"]
          ]),
        incoming: incoming("試完喇？啱唔啱身呀？", "试完了吗？合身吗？"),
        second: reply("larger", "有大一点的吗？", "jau mou daai di ge",
          ["有冇大啲嘅？", "有冇細啲嘅？"], 0, "「大啲」是大一点。", [
            ["有冇大一個碼嘅？", "jau mou daai jat go maa ge"],
            ["有冇件大啲㗎？", "jau mou gin daai di gaa"]
          ]),
        closing: incoming("有，我攞件大啲嘅畀你。", "有，我拿一件大一点的给你。")
      },
      {
        first: reply("other-colors", "我想看看其他颜色。", "ngo soeng tai haa kei taa ngaan sik",
          ["我想試吓着呢件衫。", "我想睇吓其他顏色。"], 1, "「顏色」打 ngaan sik。", [
            ["我想睇吓仲有咩色。", "ngo soeng tai haa zung jau me sik"],
            ["畀我睇吓其他色得唔得？", "bei ngo tai haa kei taa sik dak m dak"]
          ]),
        incoming: incoming("仲有黑色同藍色，你想睇邊隻？", "还有黑色和蓝色，你想看哪一种？"),
        second: reply("blue", "我想看看蓝色那件。", "ngo soeng tai haa laam sik go gin",
          ["我想睇吓黑色嗰件。", "我想睇吓藍色嗰件。"], 1, "「藍」用 m 收尾。", [
            ["藍色嗰件，我想睇吓。", "laam sik go gin ngo soeng tai haa"],
            ["唔該，畀我睇吓藍色嗰件。", "m goi bei ngo tai haa laam sik go gin"]
          ]),
        closing: incoming("得，藍色嗰件喺呢度。", "好，蓝色那件在这里。")
      }
    ],
    takeaway: "用「試吓」提出试穿，用「有冇大啲嘅」问有没有大一点的款。",
    transferContext: "你在鞋店试了一双鞋，想问有没有小一点的。",
    transfer: reply("smaller-shoes", "有小一点的鞋吗？", "jau mou sai di ge haai",
      ["有冇大啲嘅鞋？", "有冇細啲嘅鞋？"], 1, "粤语里常用「細啲」表示小一点。", [
        ["有冇細一個碼嘅鞋？", "jau mou sai jat go maa ge haai"],
        ["有冇細啲嗰對鞋呀？", "jau mou sai di go deoi haai aa"]
      ])
  },
  {
    id: "library", title: "图书馆借书", description: "在图书馆柜台借书或还书。",
    opening: incoming("你好，你想借書定還書？", "你好，你想借书还是还书？"),
    branches: [
      {
        first: reply("borrow-book", "我想借这本书。", "ngo soeng ze ni bun syu",
          ["我想還呢本書。", "我想借呢本書。"], 1, "「本」是给书用的量词。", [
            ["唔該，我想借呢本書。", "m goi ngo soeng ze ni bun syu"],
            ["呢本書我想借呀。", "ni bun syu ngo soeng ze aa"]
          ]),
        incoming: incoming("好呀，畀張圖書證我睇吓。", "好的，给我看一下借书证。"),
        second: reply("due-date", "请问这本书什么时候要还？", "m goi ni bun syu gei si jiu waan",
          ["唔該，呢本書幾時要還？", "唔該，呢本書可唔可以續借？"], 0, "「幾時」是问什么时候。", [
            ["請問呢本書幾時要還呀？", "cing man ni bun syu gei si jiu waan aa"],
            ["我幾時要還呢本書呀？", "ngo gei si jiu waan ni bun syu aa"]
          ]),
        closing: incoming("兩個禮拜之後要還。", "两周后要还。")
      },
      {
        first: reply("return-book", "我想还这本书。", "ngo soeng waan ni bun syu",
          ["我想還呢本書。", "我想借呢本書。"], 0, "「還」在这里打 waan。", [
            ["唔該，我想還呢本書。", "m goi ngo soeng waan ni bun syu"],
            ["呢本書我想還呀。", "ni bun syu ngo soeng waan aa"]
          ]),
        incoming: incoming("得呀，我幫你睇吓有冇逾期。", "好的，我帮你看看有没有逾期。"),
        second: reply("late-fee", "我要交罚款吗？", "ngo sai m sai gaau fat fun",
          ["我使唔使交罰款？", "我使唔使換張圖書證？"], 0, "用「使唔使」问需不需要。", [
            ["我要唔要交罰款呀？", "ngo jiu m jiu gaau fat fun aa"],
            ["請問使唔使交罰款？", "cing man sai m sai gaau fat fun"]
          ]),
        closing: incoming("唔使，今日啱啱好。", "不用，今天还刚刚好。")
      }
    ],
    takeaway: "「借書」和「還書」只差一个字。用「幾時要還」问归还时间。",
    transferContext: "你还没读完一本书，想问能不能多借一周。",
    transfer: reply("extend-loan", "可以多借一个星期吗？", "ho m ho ji ze do jat go sing kei",
      ["可唔可以借多一個星期？", "可唔可以借多一本書？"], 0, "「多一個星期」表示时间再延长一周。", [
        ["借多一個星期得唔得呀？", "ze do jat go sing kei dak m dak aa"],
        ["可唔可以再借多一個星期？", "ho m ho ji zoi ze do jat go sing kei"]
      ])
  }
];

const chatItems = chatScenes.flatMap(scene =>
  [...scene.branches.flatMap(({ first, second }) => [first, second]), scene.transfer]
    .map(item => [`chat-${scene.id}:${item.id}`, item])
);
