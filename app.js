/* ==========================================================================
   TradeCalc — app.js
   Zero dependencies. All math runs locally; nothing is uploaded.

   Structure
   1. i18n strings (EN / KO)
   2. Pure calculation core  (window.TradeCalc.core — unit-testable, no DOM)
   3. Number formatting helpers
   4. DOM app: tabs, language, inputs, validation, rendering, storage
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ 1. i18n */
  var I18N = {
    en: {
      'meta.title': 'Average Down Calculator — Stock & Crypto Position Size & P&L',
      'meta.desc': 'Free average down calculator for stocks and crypto: your new average price after adding shares, position size with risk/reward, and net profit with fees and breakeven price. Instant, no sign-up, works in your browser.',

      'hero.title': 'Stock & Crypto Trading Calculators',
      'hero.sub': 'Position size, average down and profit & loss — calculated instantly, free, and entirely in your browser.',
      'hero.badge1': 'No sign-up',
      'hero.badge2': 'Works offline',
      'hero.badge3': 'Nothing leaves your browser',

      'skip': 'Skip to calculators',
      'tabs.aria': 'Calculators',
      'seg.direction': 'Direction',

      'tab.position': 'Position Size',
      'tab.average': 'Average Down',
      'tab.pnl': 'Profit / Loss',

      'pos.title': 'Position Size & Risk / Reward',
      'pos.sub': 'Find how many shares or coins to buy so that a stop-out costs only the amount you chose to risk.',

      'dir.long': 'Long',
      'dir.short': 'Short',

      'common.optional': 'optional',
      'common.reset': 'Reset',

      'f.balance': 'Account Balance',
      'f.riskPct': 'Risk per Trade',
      'f.riskHint': '1–2% is typical',
      'f.entry': 'Entry Price',
      'f.stop': 'Stop-Loss Price',
      'f.target': 'Target Price',

      'r.riskAmount': 'Risk Amount',
      'r.size': 'Position Size',
      'r.value': 'Position Value',
      'r.acctPct': '% of Account',
      'r.rr': 'Risk : Reward',
      'r.profit': 'Potential Profit',

      'msg.enterPosition': 'Enter your balance, risk % and prices to see the result.',
      'msg.riskNote': '{v} of {bal}',
      'msg.leverage': 'Position value is {x}× your balance — that needs margin or leverage.',
      'msg.noTarget': 'Add a target price to see risk : reward.',

      'avg.title': 'Average Down / DCA (물타기)',
      'avg.sub': 'Add one or more buys to a position you already hold and see your new average price, total quantity and total invested.',
      'avg.holdings': 'Current holdings',
      'avg.buys': 'New buys',
      'avg.byQty': 'By quantity',
      'avg.byAmount': 'By $ amount',
      'avg.enterBuysBy': 'Enter buys by',
      'avg.removeLot': 'Remove this lot',
      'avg.addLot': 'Add another lot',
      'f.holdQty': 'Quantity Held',
      'f.holdAvg': 'Average Entry Price',
      'f.buyPrice': 'Buy Price',
      'f.buyAmount': 'Amount ($)',
      'f.curPrice': 'Current Market Price',

      'r.newAvg': 'New Average Price',
      'r.totalQty': 'Total Quantity',
      'r.totalInvested': 'Total Invested',
      'r.addedCost': 'Cost of Added Buys',
      'r.changeVsOld': 'Change vs Old Average',
      'r.vsCurrent': 'Current Price vs Average',

      'msg.enterAverage': 'Enter what you hold and at least one new buy to see your new average.',
      'msg.needRise': '{v}% rise needed to reach your average',
      'msg.aboveAvg': '{v}% above your average',
      'msg.feeHint': 'Most brokers charge a commission on every trade — check your fee schedule. Fixed commissions and spreads are not included.',

      'pnl.title': 'Profit / Loss & Fees',
      'pnl.sub': 'Net profit after fees, return on the money you put in, and the exact price you need to break even.',
      'f.exit': 'Exit Price',
      'f.qty': 'Quantity',
      'f.fee': 'Fee %',
      'f.feeBasis': 'How is the fee charged?',
      'f.feePerSide': 'Per trade — charged on buy and on sell',
      'f.feeRoundTrip': 'Total for the round trip (buy + sell)',

      'r.net': 'Net P&L',
      'r.gross': 'Gross P&L',
      'r.fees': 'Total Fees',
      'r.roi': 'ROI (on cost)',
      'r.breakeven': 'Breakeven Exit Price',

      'msg.enterPnl': 'Enter entry, exit and quantity to see your profit or loss after fees.',
      'msg.afterFees': 'after fees, before tax',

      'err.balance': 'Enter an account balance greater than 0.',
      'err.riskPct': 'Enter a risk % between 0 and 100.',
      'err.entry': 'Enter an entry price greater than 0.',
      'err.stop': 'Enter a stop-loss price greater than 0.',
      'err.stopEquals': 'The stop-loss must differ from the entry price.',
      'err.stopLong': 'For a long, the stop-loss must be below the entry price.',
      'err.stopShort': 'For a short, the stop-loss must be above the entry price.',
      'err.targetLong': 'For a long, the target must be above the entry price.',
      'err.targetShort': 'For a short, the target must be below the entry price.',
      'err.price': 'Enter a price greater than 0.',
      'err.amount': 'Enter an amount greater than 0.',
      'err.exit': 'Enter an exit price greater than 0.',
      'err.qty': 'Enter a quantity greater than 0.',
      'err.holdQty': 'Enter the quantity you hold (0 is allowed).',
      'err.holdAvg': 'Enter an average entry price greater than 0.',
      'err.fee': 'Enter a fee between 0 and 100.',
      'err.noLots': 'Enter a buy price and quantity.',

      'art.title': 'How these calculators work',
      'art.posTitle': 'Position size from risk',
      'art.posBody': 'Risk amount ÷ (entry − stop) = number of shares. If you can lose $100 and your stop is $2 below entry, you buy 50 shares — a $5,000 position. The risk/reward ratio tells you how much you stand to make for every dollar you risk.',
      'art.avgTitle': 'Average price after buying more',
      'art.avgBody': 'Total cost ÷ total quantity. 100 shares at $50 plus 100 shares at $40 is $9,000 for 200 shares, so the new average is $45. Buying more at a lower price lowers the average — but it also puts more money at risk, which is why averaging down needs a plan.',
      'art.pnlTitle': 'Profit after fees',
      'art.pnlBody': 'Gross profit is (exit − entry) × quantity. Fees are charged on both legs of the trade, so they are subtracted twice. The breakeven price is slightly better than your entry, and it grows with the fee rate and the position size.',
      'art.faqTitle': 'Frequently asked questions',
      'faq.q1': 'What percentage should I risk per trade?',
      'faq.a1': 'Many traders risk 0.5–2% of their account on a single trade, because a losing streak of a few trades at 10% risk would be hard to recover from. The right number depends on your strategy\'s win rate and on how much of your capital you are willing to lose, so treat the default as a starting point, not a rule.',
      'faq.q2': 'Why does my position value exceed my account balance?',
      'faq.a2': 'A tight stop means you can hold a large position for a small risk. If the position value is bigger than your balance, you need margin or leverage to take it — and a gap through your stop would lose more than the amount you planned. The calculator shows the position as a multiple of your balance so the leverage is visible.',
      'faq.q3': 'Does averaging down improve my position?',
      'faq.a3': 'It lowers your average price, which means the price has to rise less to get you back to breakeven. It does not reduce the money you have already lost, and it increases your exposure. Averaging down works when your reason for owning the asset is still valid; it is dangerous when it is only a way to avoid taking a loss.',
      'faq.q4': 'How are fees applied in the P&L calculator?',
      'faq.a4': 'Choose "per trade" if your broker charges the fee on both the buy and the sell (most common): the fee % is applied to the buy value and again to the sell value. Choose "round trip" if your fee figure already covers both sides together: it is then applied to the average of the buy and sell value. Fixed commissions and spreads are not included.',
      'faq.q5': 'Can I use it for crypto and for other currencies?',
      'faq.a5': 'Yes. The math only needs a price and a quantity, so it works the same for coins, shares, futures or FX. The dollar sign is just a label — enter amounts in whatever currency you trade in, as long as every field uses the same one.',

      'seo.whatTitle': 'What is an average down calculator?',
      'seo.whatBody': 'Averaging down means buying more of a stock or coin after the price falls, so your average entry price goes down. Enter what you already hold at its average price, then the price and quantity (or dollar amount) of each new buy, and this page shows your new average price, total quantity and total invested — instantly, without a spreadsheet.',
      'seo.formulaTitle': 'The average price formula',
      'seo.formulaBody': 'New average price = (shares held × old average price + shares bought × buy price) ÷ (shares held + shares bought). Example: 100 shares at $50 plus 100 shares at $40 is $9,000 ÷ 200 shares = $45. If you have a target average price instead, the extra shares you need are (shares held × (old average − target)) ÷ (target − buy price). A target lower than the price you buy at is impossible.',
      'seo.howTitle': 'How to use it',
      'seo.how1': 'Enter the quantity you hold and your average entry price.',
      'seo.how2': 'Add each planned buy by price and quantity — or switch to “by $ amount” and enter the money you want to spend.',
      'seo.how3': 'Add the current price to see how far it has to rise (or how far above it trades) before you break even.',
      'seo.mistakesTitle': 'Three common mistakes',
      'seo.mistake1': 'A lower average price does not shrink the loss you already have — it only shortens the distance back to breakeven.',
      'seo.mistake2': 'A target average below your buy price cannot be reached; the average can only fall as far as the price you pay.',
      'seo.mistake3': 'Leaving out fees and tax makes real breakeven further away than the calculator shows — enter your fee rate in the P&L tab.',
      'seo.cryptoTitle': 'Crypto and US stocks priced in dollars',
      'seo.cryptoBody': 'The same math works for coins and for overseas stocks priced in dollars: all you need is a price and a quantity. Fractional quantities such as 0.0001 BTC or 3.5 shares are shown to 8 decimals. The dollar sign is only a label — enter every field in one currency.',
      'faq.q6': 'What does averaging down (물타기) mean?',
      'faq.a6': '“Mul-tagi” is the Korean word for averaging down: buying more after a fall to lower your average price. It does not erase the loss you already have — it only changes the price at which you are level again.',
      'faq.q7': 'Can I use it without Excel?',
      'faq.a7': 'Yes. Everything runs in your browser: no download, no spreadsheet formula to copy, no sign-up. Your last inputs stay in this browser only.',

      'foot.disclaimer': 'For informational and calculation purposes only. Not financial advice.',
      'foot.privacy': 'No tracking · No account · All math runs in your browser.',
      'foot.privacyLink': 'Privacy'
    },

    ko: {
      'meta.title': '물타기 계산기 · 평단가 계산기 — 주식·코인 포지션·손익',
      'meta.desc': '주식·코인 물타기 계산기. 평단가(평균단가) 낮추기와 추매 후 새 평단가, 포지션 크기와 손익비, 수수료를 뺀 손익과 손익분기 가격을 브라우저에서 바로 계산합니다. 회원가입 없이 무료.',

      'hero.title': '물타기 계산기 · 평단가 계산기',
      'hero.sub': '물타기(추매) 후 새 평단가, 리스크 기반 포지션 크기, 수수료를 뺀 손익과 손익분기 가격을 브라우저에서 바로 계산합니다. 무료이고 회원가입이 필요 없습니다.',
      'hero.badge1': '회원가입 없음',
      'hero.badge2': '오프라인에서도 작동',
      'hero.badge3': '데이터는 브라우저 밖으로 나가지 않음',

      'skip': '계산기로 바로 가기',
      'tabs.aria': '계산기 선택',
      'seg.direction': '포지션 방향',

      'tab.position': '포지션 크기',
      'tab.average': '물타기',
      'tab.pnl': '손익 계산',

      'pos.title': '포지션 크기 · 손익비 계산',
      'pos.sub': '손절이 닿았을 때 내가 정한 금액만 잃도록 몇 주(몇 개)를 사야 하는지 계산합니다.',

      'dir.long': '롱(매수)',
      'dir.short': '숏(매도)',

      'common.optional': '선택',
      'common.reset': '초기화',

      'f.balance': '계좌 잔고',
      'f.riskPct': '1회 리스크 비중',
      'f.riskHint': '보통 1~2%',
      'f.entry': '진입가',
      'f.stop': '손절가',
      'f.target': '목표가',

      'r.riskAmount': '감수 금액',
      'r.size': '포지션 수량',
      'r.value': '포지션 금액',
      'r.acctPct': '계좌 대비 비중',
      'r.rr': '손익비 (R:R)',
      'r.profit': '목표 달성 시 수익',

      'msg.enterPosition': '잔고·리스크 비중·가격을 입력하면 결과가 표시됩니다.',
      'msg.riskNote': '{bal} 잔고의 {v}',
      'msg.leverage': '포지션 금액이 계좌의 {x}배입니다. 마진이나 레버리지가 필요합니다.',
      'msg.noTarget': '목표가를 입력하면 손익비가 표시됩니다.',

      'avg.title': '물타기 · 평균단가 계산기',
      'avg.sub': '보유 중인 물량에 추가 매수를 더해 새 평균단가와 총 수량, 총 투자금을 계산합니다.',
      'avg.holdings': '현재 보유',
      'avg.buys': '추가 매수',
      'avg.byQty': '수량으로',
      'avg.byAmount': '금액($)으로',
      'avg.enterBuysBy': '추가 매수 입력 방식',
      'avg.removeLot': '이 매수 삭제',
      'avg.addLot': '매수 추가',
      'f.holdQty': '보유 수량',
      'f.holdAvg': '평균 진입가',
      'f.buyPrice': '매수 가격',
      'f.buyAmount': '금액($)',
      'f.curPrice': '현재가',

      'r.newAvg': '새 평균단가',
      'r.totalQty': '총 수량',
      'r.totalInvested': '총 투자금',
      'r.addedCost': '추가 매수 금액',
      'r.changeVsOld': '기존 평균 대비',
      'r.vsCurrent': '현재가 − 평균단가',

      'msg.enterAverage': '보유 물량과 추가 매수를 입력하면 새 평균단가가 표시됩니다.',
      'msg.needRise': '평균단가까지 {v}% 상승 필요',
      'msg.aboveAvg': '평균단가보다 {v}% 높음',
      'msg.feeHint': '보통 증권사는 매 거래마다 수수료를 받습니다. 본인 수수료율을 확인하세요. 고정 수수료와 스프레드는 제외됩니다.',

      'pnl.title': '손익 · 수수료 계산',
      'pnl.sub': '수수료를 뺀 순손익과 투자원금 대비 수익률(ROI), 손익분기 가격을 계산합니다.',
      'f.exit': '청산가',
      'f.qty': '수량',
      'f.fee': '수수료 %',
      'f.feeBasis': '수수료 부과 방식',
      'f.feePerSide': '매수·매도 각각 부과',
      'f.feeRoundTrip': '왕복 합계 (매수+매도)',

      'r.net': '순손익',
      'r.gross': '총손익',
      'r.fees': '총 수수료',
      'r.roi': 'ROI (원금 대비)',
      'r.breakeven': '손익분기 청산가',

      'msg.enterPnl': '진입가·청산가·수량을 입력하면 수수료를 뺀 손익이 표시됩니다.',
      'msg.afterFees': '수수료 반영 · 세금과 슬리피지는 제외',

      'err.balance': '계좌 잔고를 0보다 크게 입력하세요.',
      'err.riskPct': '리스크 비중을 0~100% 사이로 입력하세요.',
      'err.entry': '진입가를 0보다 크게 입력하세요.',
      'err.stop': '손절가를 0보다 크게 입력하세요.',
      'err.stopEquals': '손절가는 진입가와 달라야 합니다.',
      'err.stopLong': '롱 포지션은 손절가가 진입가보다 낮아야 합니다.',
      'err.stopShort': '숏 포지션은 손절가가 진입가보다 높아야 합니다.',
      'err.targetLong': '롱 포지션은 목표가가 진입가보다 높아야 합니다.',
      'err.targetShort': '숏 포지션은 목표가가 진입가보다 낮아야 합니다.',
      'err.price': '가격을 0보다 크게 입력하세요.',
      'err.amount': '금액을 0보다 크게 입력하세요.',
      'err.exit': '청산가를 0보다 크게 입력하세요.',
      'err.qty': '수량을 0보다 크게 입력하세요.',
      'err.holdQty': '보유 수량을 입력하세요(0도 가능).',
      'err.holdAvg': '평균 진입가를 0보다 크게 입력하세요.',
      'err.fee': '수수료를 0~100% 사이로 입력하세요.',
      'err.noLots': '추가 매수의 가격과 수량을 입력하세요.',

      'art.title': '계산 원리',
      'art.posTitle': '리스크로 포지션 크기 구하기',
      'art.posBody': '감수 금액 ÷ (진입가 − 손절가) = 매수 수량. 100달러까지 잃어도 된다고 정했고 손절가가 진입가보다 2달러 아래라면, 50주를 사게 됩니다(포지션 5,000달러). 손익비는 1달러를 걸고 얼마를 벌 수 있는지를 보여줍니다.',
      'art.avgTitle': '추가 매수 후 평균단가',
      'art.avgBody': '총 매입금액 ÷ 총 수량. 50달러에 100주, 40달러에 100주를 샀다면 200주에 9,000달러이므로 새 평균단가는 45달러입니다. 싸게 더 살수록 평균단가는 내려가지만 그만큼 위험에 노출되는 금액도 늘어납니다. 그래서 물타기에는 계획이 필요합니다.',
      'art.pnlTitle': '수수료를 뺀 손익',
      'art.pnlBody': '총손익은 (청산가 − 진입가) × 수량입니다. 수수료는 매수와 매도 양쪽에 부과되므로 사실상 두 번 빠져나갑니다. 그래서 손익분기 가격은 진입가보다 조금 더 멀어지고, 수수료율이 높을수록 그 차이도 커집니다.',
      'art.faqTitle': '자주 묻는 질문',
      'faq.q1': '한 번의 거래에 계좌의 몇 %를 걸어야 하나요?',
      'faq.a1': '보통 한 거래당 계좌의 0.5~2%를 걸어요. 10%씩 걸면 연속 손실 몇 번으로 회복이 어려워지기 때문입니다. 정답은 전략의 승률과 감당할 수 있는 손실 폭에 따라 달라지니, 기본값은 출발점으로만 보세요.',
      'faq.q2': '포지션 금액이 계좌 잔고보다 큰 이유는 무엇인가요?',
      'faq.a2': '손절 폭이 좁으면 적은 리스크로 큰 포지션을 보유할 수 있습니다. 포지션 금액이 잔고보다 크다면 마진이나 레버리지가 필요하고, 손절가를 뚫고 급하게 움직이면 계획한 금액보다 더 잃을 수 있습니다. 계산기는 포지션을 잔고의 배수로 보여줘 레버리지가 눈에 보이게 합니다.',
      'faq.q3': '물타기는 포지션을 개선하나요?',
      'faq.a3': '평균단가가 내려가므로 본전까지 오르는 데 필요한 상승폭이 줄어듭니다. 다만 이미 잃은 돈이 줄어드는 것은 아니고 노출은 커집니다. 자산을 보유한 이유가 여전히 유효할 때는 도움이 되지만, 손실을 피하려는 수단으로만 쓴다면 위험합니다.',
      'faq.q4': '손익 계산기에서 수수료는 어떻게 적용되나요?',
      'faq.a4': '증권사가 매수와 매도 양쪽에 수수료를 받는다면(대부분) "매수·매도 각각 부과"를 고르세요. 수수료율이 매수 금액과 매도 금액에 각각 적용됩니다. 입력한 수수료가 왕복 합계라면 "왕복 합계"를 선택하면 되고, 이때는 매수·매도 금액의 평균에 적용됩니다. 고정 수수료와 스프레드는 포함되지 않습니다.',
      'faq.q5': '코인이나 다른 통화에도 쓸 수 있나요?',
      'faq.a5': '네. 가격과 수량만 있으면 되므로 코인, 주식, 선물, 외환 모두 같게 계산됩니다. 달러 표시는 이름표일 뿐이니 모든 칸에 같은 통화로 입력하면 됩니다.',

      'seo.whatTitle': '물타기 계산기란?',
      'seo.whatBody': '물타기는 보유한 주식이나 코인의 가격이 내렸을 때 더 싼 값에 추가로 사서 평균 매입단가(평단가)를 낮추는 방법입니다. 보유 수량과 평단가, 추가 매수 가격과 수량(또는 금액)을 넣으면 새 평단가와 총 수량, 총 투자금이 바로 계산됩니다. 엑셀 없이 브라우저에서 바로 쓸 수 있습니다.',
      'seo.formulaTitle': '평단가(물타기) 계산 공식',
      'seo.formulaBody': '새 평단가 = (보유 수량 × 기존 평단가 + 추가 매수 수량 × 매수 가격) ÷ (보유 수량 + 추가 매수 수량). 예를 들어 50달러에 100주를 들고 있고 40달러에 100주를 더 사면 9,000달러 ÷ 200주 = 45달러가 됩니다. 목표 평단가가 정해져 있다면 필요한 추가 수량은 (보유 수량 × (기존 평단가 − 목표 평단가)) ÷ (목표 평단가 − 매수 가격)입니다. 매수 가격보다 낮은 목표 평단가는 만들 수 없습니다.',
      'seo.howTitle': '물타기 계산기 사용법',
      'seo.how1': '현재 보유 수량과 평균 진입가를 입력합니다.',
      'seo.how2': '추가 매수 가격과 수량을 넣습니다. 금액으로 살 계획이라면 “금액($)으로”를 눌러 투입할 금액을 입력하세요.',
      'seo.how3': '현재가를 넣으면 평단가까지 몇 % 남았는지(또는 평단가보다 얼마나 위인지) 바로 보입니다.',
      'seo.mistakesTitle': '자주 하는 실수 3가지',
      'seo.mistake1': '평단가가 내려가도 이미 잃은 금액은 줄지 않습니다. 본전까지의 거리만 짧아집니다.',
      'seo.mistake2': '매수 가격보다 낮은 목표 평단가는 만들 수 없습니다. 평단가는 매수한 가격까지만 내려갑니다.',
      'seo.mistake3': '수수료와 세금을 빼면 실제 본전은 계산보다 더 멀어집니다. 손익 계산 탭에 수수료율을 넣어 확인하세요.',
      'seo.cryptoTitle': '코인·미국주식(달러)에도 그대로',
      'seo.cryptoBody': '코인과 달러로 거래하는 해외주식도 가격과 수량만 있으면 같은 방식으로 계산됩니다. 0.0001 BTC나 3.5주 같은 소수점 수량도 8자리까지 표시합니다. 달러 표시는 이름표일 뿐이니 모든 칸을 같은 통화(달러 또는 원)로 입력하세요.',
      'faq.q6': '물타기 뜻이 뭔가요?',
      'faq.a6': '물타기는 주가가 내렸을 때 더 싸게 추가 매수해 평균 매입단가를 낮추는 것을 말합니다. 이미 잃은 손실이 없어지는 것은 아니고, 본전이 되는 가격이 내려갈 뿐입니다.',
      'faq.q7': '엑셀 없이 쓸 수 있나요?',
      'faq.a7': '네. 설치나 엑셀 수식 없이 브라우저에서 바로 계산됩니다. 회원가입도 필요 없고, 입력한 값은 이 브라우저에만 저장됩니다.',

      'foot.disclaimer': '정보와 계산 목적으로만 제공됩니다. 투자 조언이 아닙니다.',
      'foot.privacy': '추적 없음 · 계정 없음 · 모든 계산은 브라우저에서 실행',
      'foot.privacyLink': '개인정보 처리방침'
    }
  };

  /* The page's own language comes from <html data-default-lang="ko"> (ko/index.html).
     The root page is language-neutral and starts in English. Guarded for the
     headless unit-test run, where there is no document at all. */
  var PAGE_LANG = (typeof document === 'undefined') ? 'en'
    : (document.documentElement.getAttribute('data-default-lang') === 'ko' ? 'ko' : 'en');
  var lang = PAGE_LANG;
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || (I18N.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return s;
  }

  /* --------------------------------------------------- 2. calculation core */
  var core = {
    /** Parse a typed value: allows "1,234.56", "$1.5", spaces. Returns NaN if not a number. */
    num: function (v) {
      if (v === null || v === undefined) return NaN;
      var s = String(v).replace(/[,\s_$₩€£]/g, '');
      if (s === '' || s === '-' || s === '.') return NaN;
      var n = Number(s);
      return isFinite(n) ? n : NaN;
    },

    hourglass: function (o) {
      var self = this;
      return Object.keys(o).every(function (k) {
        return isNaN(self.num(o[k]));
      });
    },

    /* a) Position size & risk/reward ------------------------------------ */
    positionSize: function (input) {
      var i = input || {};
      var balance = this.num(i.balance), riskPct = this.num(i.riskPct);
      var entry = this.num(i.entry), stop = this.num(i.stop), target = this.num(i.target);
      var direction = i.direction === 'short' ? 'short' : 'long';
      var errors = [];

      if (!(balance > 0)) errors.push('err.balance');
      if (!(riskPct > 0 && riskPct <= 100)) errors.push('err.riskPct');
      if (!(entry > 0)) errors.push('err.entry');
      if (!(stop > 0)) errors.push('err.stop');

      if (entry > 0 && stop > 0) {
        if (stop === entry) errors.push('err.stopEquals');
        else if (direction === 'long' && stop > entry) errors.push('err.stopLong');
        else if (direction === 'short' && stop < entry) errors.push('err.stopShort');
      }

      var hasTarget = target > 0;
      if (hasTarget && entry > 0) {
        if (direction === 'long' && target <= entry) errors.push('err.targetLong');
        if (direction === 'short' && target >= entry) errors.push('err.targetShort');
      }

      var empty = this.hourglass({
        balance: i.balance, riskPct: i.riskPct, entry: i.entry, stop: i.stop, target: i.target
      });

      if (errors.length) return { ok: false, errors: errors, empty: empty };

      var riskAmount = balance * riskPct / 100;
      var stopDistance = Math.abs(entry - stop);
      var size = riskAmount / stopDistance;
      var value = size * entry;

      var out = {
        ok: true,
        errors: [],
        empty: false,
        direction: direction,
        riskAmount: riskAmount,
        stopDistance: stopDistance,
        size: size,
        value: value,
        accountPct: (value / balance) * 100,
        leverage: value / balance,
        rr: null,
        profit: null
      };
      if (hasTarget) {
        var perUnit = Math.abs(target - entry);
        out.rr = perUnit / stopDistance;
        out.profit = perUnit * size;
      }
      return out;
    },

    /* b) Average down / DCA --------------------------------------------- */
    averageDown: function (input) {
      var i = input || {};
      var mode = i.mode === 'amount' ? 'amount' : 'qty';
      var holdQty = this.num(i.qty);
      var holdAvg = this.num(i.avgPrice);
      var current = this.num(i.current);
      var lots = (i.lots || []).map(function (l) { return { price: l.price, qty: l.qty }; });

      var errors = [];      // { key, row } — row null means a holdings field
      var emptyLots = lots.every(function (l) {
        return isNaN(core.num(l.price)) && isNaN(core.num(l.qty));
      });
      var empty = emptyLots && isNaN(holdQty) && isNaN(holdAvg);

      var qty0 = isNaN(holdQty) ? 0 : holdQty;
      var hasHoldings = qty0 > 0;
      if (hasHoldings && !(holdAvg > 0)) errors.push({ key: 'err.holdAvg', row: null });
      if (holdQty < 0) errors.push({ key: 'err.holdQty', row: null });

      var totalQty = hasHoldings ? qty0 : 0;
      var totalCost = hasHoldings ? qty0 * holdAvg : 0;
      var addedCost = 0;
      var addedQty = 0;
      var validLots = 0;

      for (var r = 0; r < lots.length; r++) {
        var lot = lots[r];
        var p = this.num(lot.price);
        var second = this.num(lot.qty);
        var untouched = isNaN(p) && isNaN(second);
        if (untouched) continue;

        if (!(p > 0)) { errors.push({ key: 'err.price', row: r }); continue; }
        var q = mode === 'qty' ? second : second / p;
        if (!(q > 0) || !isFinite(q)) {
          errors.push({ key: mode === 'qty' ? 'err.qty' : 'err.amount', row: r });
          continue;
        }
        validLots++;
        addedQty += q;
        addedCost += q * p;
        totalQty += q;
        totalCost += q * p;
      }

      if (!empty && !errors.length && validLots === 0 && !hasHoldings) {
        errors.push({ key: 'err.noLots', row: null });
      }

      if (errors.length || totalQty <= 0) {
        return { ok: false, errors: errors, empty: empty };
      }

      var newAvg = totalCost / totalQty;
      return {
        ok: true,
        errors: [],
        empty: false,
        newAvg: newAvg,
        totalQty: totalQty,
        totalCost: totalCost,
        addedCost: addedCost,
        addedQty: addedQty,
        lotsUsed: validLots,
        // how far the new average sits from the old one (negative = lower)
        avgChangePct: hasHoldings && holdAvg > 0 ? ((newAvg - holdAvg) / holdAvg) * 100 : null,
        // where the current price sits relative to the new average
        fromCurrentPct: current > 0 ? ((current - newAvg) / newAvg) * 100 : null
      };
    },

    /* c) Profit / loss & fees ------------------------------------------- */
    pnl: function (input) {
      var i = input || {};
      var entry = this.num(i.entry), exit = this.num(i.exit);
      var qty = this.num(i.qty), fee = this.num(i.fee);
      var feeBasis = i.feeBasis === 'roundTrip' ? 'roundTrip' : 'perSide';
      var direction = i.direction === 'short' ? 'short' : 'long';
      var errors = [];

      if (!(entry > 0)) errors.push('err.entry');
      if (!(exit > 0)) errors.push('err.exit');
      if (!(qty > 0)) errors.push('err.qty');
      if (isNaN(fee)) fee = 0;
      if (fee < 0 || fee >= 100) errors.push('err.fee');

      var empty = this.hourglass({ entry: i.entry, exit: i.exit, qty: i.qty, fee: i.fee });
      if (errors.length) return { ok: false, errors: errors, empty: empty };

      var rate = (feeBasis === 'roundTrip' ? fee / 2 : fee) / 100;
      var buyNotional = entry * qty;
      var sellNotional = exit * qty;
      var gross = direction === 'long' ? (exit - entry) * qty : (entry - exit) * qty;
      var fees = (buyNotional + sellNotional) * rate;
      var net = gross - fees;
      var roi = buyNotional > 0 ? (net / buyNotional) * 100 : null;
      var breakeven = null;
      if (direction === 'long') {
        if (1 - rate > 0) breakeven = entry * (1 + rate) / (1 - rate);
      } else if (1 + rate > 0) {
        breakeven = entry * (1 - rate) / (1 + rate);
      }

      return {
        ok: true,
        errors: [],
        empty: false,
        direction: direction,
        gross: gross,
        fees: fees,
        net: net,
        roi: roi,
        breakeven: breakeven,
        buyNotional: buyNotional,
        sellNotional: sellNotional,
        feeRatePerLeg: rate
      };
    }
  };

  /* ------------------------------------------------------- 3. formatting */
  var hasOwn = function (v) { return typeof v === 'number' && isFinite(v); };

  function group(intPart) {
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function money(v) {
    if (!hasOwn(v)) return '—';
    var neg = v < 0, a = Math.abs(v);
    var dec = (a > 0 && a < 0.01) ? 6 : 2;
    var s = a.toFixed(dec);
    var parts = s.split('.');
    return (neg ? '-' : '') + '$' + group(parts[0]) + (parts[1] ? '.' + parts[1] : '');
  }

  function qty(v) {
    if (!hasOwn(v)) return '—';
    var neg = v < 0, a = Math.abs(v);
    var dec = a >= 1000 ? 2 : (a >= 1 ? 4 : 8);
    var s = a.toFixed(dec);
    if (s.indexOf('.') > -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    var parts = s.split('.');
    return (neg ? '-' : '') + group(parts[0]) + (parts[1] ? '.' + parts[1] : '');
  }

  function pct(v, signed) {
    if (!hasOwn(v)) return '—';
    var s = Math.abs(v).toFixed(2);
    var sign = v < 0 ? '-' : (signed ? '+' : '');
    return sign + s + '%';
  }

  function numStr(v) {
    if (!hasOwn(v)) return '';
    var s = v.toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }

  function ratio(v) {
    if (!hasOwn(v) || v === 0) return '—';
    return '1 : ' + v.toFixed(2);
  }

  function times(v) {
    return v >= 10 ? Math.round(v) + '×' : v.toFixed(1).replace(/\.0$/, '') + '×';
  }

  var API = { core: core, money: money, qty: qty, pct: pct, ratio: ratio, i18n: I18N };
  if (typeof window !== 'undefined') window.TradeCalc = API;
  if (typeof document === 'undefined') return;   // headless unit-test mode

  /* ------------------------------------------------------------ 4. DOM app */
  var $ = function (id) { return document.getElementById(id); };
  var state = {
    dirs: { position: 'long', pnl: 'long' },
    avgMode: 'qty',
    lots: [{ price: '', qty: '' }]
  };
  var STORE_KEY = 'tradecalc.v1';

  /* ---- tiny storage (fails silently in private mode) ---- */
  function save() {
    try {
      var vals = {};
      Array.prototype.forEach.call(document.querySelectorAll('input[data-calc]'), function (el) {
        vals[el.id] = el.value;
      });
      var sel = $('pn-feebasis');
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: lang,
        dirs: state.dirs,
        avgMode: state.avgMode,
        vals: vals,
        feeBasis: sel ? sel.value : 'perSide',
        lots: state.lots
      }));
    } catch (e) { /* ignore */ }
  }

  function restore() {
    var raw;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { return; }
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    if (!data || typeof data !== 'object') return;

    if (data.dirs) {
      if (data.dirs.position === 'short' || data.dirs.position === 'long') state.dirs.position = data.dirs.position;
      if (data.dirs.pnl === 'short' || data.dirs.pnl === 'long') state.dirs.pnl = data.dirs.pnl;
    }
    if (data.avgMode === 'amount' || data.avgMode === 'qty') state.avgMode = data.avgMode;
    if (Array.isArray(data.lots) && data.lots.length) {
      state.lots = data.lots.slice(0, 12).map(function (l) {
        return { price: String(l.price == null ? '' : l.price), qty: String(l.qty == null ? '' : l.qty) };
      });
    }
    if (data.vals) {
      Object.keys(data.vals).forEach(function (id) {
        var el = $(id);
        if (el && typeof data.vals[id] === 'string') el.value = data.vals[id];
      });
    }
    if (data.feeBasis && $('pn-feebasis')) $('pn-feebasis').value = data.feeBasis;
    /* A stored preference only applies on the language-neutral root page; a page that
       declares its own language (the Korean /ko/ page) always opens in that language. */
    if (data.lang && I18N[data.lang] && PAGE_LANG === 'en') setLang(data.lang, true);
  }

  /* ---- language ---- */
  function applyI18n() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.getAttribute('data-i18n');
      if (I18N[lang][key]) el.textContent = I18N[lang][key];
    });
    document.title = t('meta.title');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));

    /* aria-labels are attributes, not text, so they carry their own marker. */
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      var akey = el.getAttribute('data-i18n-aria');
      if (I18N[lang][akey]) el.setAttribute('aria-label', I18N[lang][akey]);
    });

    Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setLang(next, quiet) {
    if (!I18N[next]) next = 'en';
    lang = next;
    applyI18n();
    renderLots();
    renderPosition();
    renderAverage();
    renderPnl();
    if (!quiet) save();
  }

  /* ---- tabs ---- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function selectTab(name, focus) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-tab') === name;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      var panel = $('panel-' + tab.getAttribute('data-tab'));
      if (panel) {
        panel.hidden = !on;
        panel.classList.toggle('is-active', on);
      }
      if (on && focus) tab.focus();
    });
  }
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { selectTab(tab.getAttribute('data-tab')); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        selectTab(tabs[next].getAttribute('data-tab'), true);
      }
    });
  });

  /* ---- helpers for rendering ---- */
  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }
  function setTone(el, v) {
    if (!el) return;
    el.classList.remove('is-gain', 'is-loss', 'is-muted');
    if (!hasOwn(v) || v === 0) el.classList.add('is-muted');
    else el.classList.add(v > 0 ? 'is-gain' : 'is-loss');
  }
  function setMsg(id, text, kind) {
    var el = $(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove('is-error', 'is-warn');
    if (kind) el.classList.add(kind);
  }
  function markInvalid(ids, errors) {
    ids.forEach(function (id) { var el = $(id); if (el) el.classList.remove('is-invalid'); });
    (errors || []).forEach(function (id) {
      var el = $(id);
      if (el) el.classList.add('is-invalid');
    });
  }
  function clearOut(ids) {
    ids.forEach(function (id) { setText(id, '—'); });
  }

  /* ---- segmented controls ---- */
  function syncSegments() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-dir-group]'), function (b) {
      var g = b.getAttribute('data-dir-group');
      var on = state.dirs[g] === b.getAttribute('data-dir');
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-avg-mode]'), function (b) {
      var on = state.avgMode === b.getAttribute('data-avg-mode');
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-dir-group]'), function (btn) {
    btn.addEventListener('click', function () {
      state.dirs[btn.getAttribute('data-dir-group')] = btn.getAttribute('data-dir');
      syncSegments();
      renderPosition();
      renderPnl();
      save();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-avg-mode]'), function (btn) {
    btn.addEventListener('click', function () {
      var next = btn.getAttribute('data-avg-mode');
      var prev = state.avgMode;
      if (next === prev) return;
      // Convert existing lot values so the meaning of each row is preserved.
      state.lots = state.lots.map(function (lot) {
        var p = core.num(lot.price);
        var v = core.num(lot.qty);
        if (!(p > 0) || isNaN(v)) return lot;
        if (next === 'amount' && prev === 'qty') return { price: lot.price, qty: numStr(v * p) };
        if (next === 'qty' && prev === 'amount') return { price: lot.price, qty: numStr(v / p) };
        return lot;
      });
      state.avgMode = next;
      syncSegments();
      renderLots();
      renderAverage();
      save();
    });
  });

  /* ---- 1. position size rendering ---- */
  var PS_OUT = ['ps-out-size', 'ps-out-value', 'ps-out-pct', 'ps-out-rr', 'ps-out-profit'];

  function readPosition() {
    return {
      direction: state.dirs.position,
      balance: $('ps-balance').value,
      riskPct: $('ps-risk').value,
      entry: $('ps-entry').value,
      stop: $('ps-stop').value,
      target: $('ps-target').value
    };
  }

  var PS_FIELDS = {
    'err.balance': ['ps-balance'],
    'err.riskPct': ['ps-risk'],
    'err.entry': ['ps-entry'],
    'err.stop': ['ps-stop'],
    'err.stopEquals': ['ps-stop'],
    'err.stopLong': ['ps-stop'],
    'err.stopShort': ['ps-stop'],
    'err.targetLong': ['ps-target'],
    'err.targetShort': ['ps-target']
  };
  var PS_ALL = ['ps-balance', 'ps-risk', 'ps-entry', 'ps-stop', 'ps-target'];

  function renderPosition() {
    var r = core.positionSize(readPosition());
    var hero = $('ps-out-risk');

    if (!r.ok) {
      clearOut(PS_OUT);
      setText('ps-out-risk', '—');
      setText('ps-out-risk-note', '');
      if (hero) hero.classList.remove('is-gain', 'is-loss');
      var bad = [];
      (r.errors || []).forEach(function (k) { bad = bad.concat(PS_FIELDS[k] || []); });
      /* nothing typed yet: ask for input instead of flagging empty fields red */
      markInvalid(PS_ALL, r.empty ? [] : bad);
      setMsg('ps-msg', r.empty ? t('msg.enterPosition') : t(r.errors[0]), r.empty ? null : 'is-error');
      var wrap = $('ps-rr-wrap');
      if (wrap) wrap.hidden = true;
      return;
    }

    markInvalid(PS_ALL, []);
    setText('ps-out-risk', money(r.riskAmount));

    var i = readPosition();
    setText('ps-out-risk-note', t('msg.riskNote', {
      v: pct(core.num(i.riskPct), false),
      bal: money(core.num(i.balance))
    }));
    setText('ps-out-size', qty(r.size));
    setText('ps-out-value', money(r.value));
    setText('ps-out-pct', pct(r.accountPct, false));

    var rrEl = $('ps-out-rr');
    var profitEl = $('ps-out-profit');
    if (r.rr !== null) {
      setText('ps-out-rr', ratio(r.rr));
      if (rrEl) rrEl.classList.remove('is-muted');
      setText('ps-out-profit', money(r.profit));
      setTone(profitEl, r.profit);
      var wrap = $('ps-rr-wrap');
      if (wrap) wrap.hidden = false;
      var share = 100 * (1 / (1 + Math.max(r.rr, 0.0001)));
      var riskSeg = $('ps-rr-risk'), rewSeg = $('ps-rr-reward');
      if (riskSeg) riskSeg.style.width = share.toFixed(2) + '%';
      if (rewSeg) rewSeg.style.width = (100 - share).toFixed(2) + '%';
      setText('ps-rr-risk-label', '1R');
      setText('ps-rr-reward-label', r.rr.toFixed(2) + 'R');
    } else {
      setText('ps-out-rr', '—');
      if (rrEl) rrEl.classList.add('is-muted');
      setText('ps-out-profit', '—');
      if (profitEl) { profitEl.classList.remove('is-gain', 'is-loss'); profitEl.classList.add('is-muted'); }
      var w = $('ps-rr-wrap');
      if (w) w.hidden = true;
    }

    if (r.accountPct > 100) {
      setMsg('ps-msg', t('msg.leverage', { x: times(r.leverage) }), 'is-warn');
    } else if (r.rr === null) {
      setMsg('ps-msg', t('msg.noTarget'));
    } else {
      setMsg('ps-msg', '');
    }
  }

  /* ---- 2. average down rendering ---- */
  function renderLots() {
    var box = $('lots');
    if (!box) return;
    box.textContent = '';
    state.lots.forEach(function (lot, idx) {
      var row = document.createElement('div');
      row.className = 'lot';
      row.setAttribute('data-lot', String(idx));

      var f1 = document.createElement('div');
      f1.className = 'field';
      var l1 = document.createElement('label');
      l1.setAttribute('for', 'lot-' + idx + '-price');
      l1.textContent = t('f.buyPrice');
      var w1 = document.createElement('div');
      w1.className = 'input-wrap';
      var pre = document.createElement('span');
      pre.className = 'affix pre';
      pre.textContent = '$';
      var i1 = document.createElement('input');
      i1.id = 'lot-' + idx + '-price';
      i1.type = 'text';
      i1.inputMode = 'decimal';
      i1.autocomplete = 'off';
      i1.placeholder = '45.00';
      i1.setAttribute('data-lot-field', 'price');
      i1.setAttribute('data-lot-index', String(idx));
      i1.value = lot.price;
      w1.appendChild(pre); w1.appendChild(i1);
      f1.appendChild(l1); f1.appendChild(w1);

      var f2 = document.createElement('div');
      f2.className = 'field';
      var l2 = document.createElement('label');
      l2.setAttribute('for', 'lot-' + idx + '-qty');
      l2.textContent = state.avgMode === 'qty' ? t('f.qty') : t('f.buyAmount');
      var w2 = document.createElement('div');
      w2.className = 'input-wrap';
      if (state.avgMode === 'amount') {
        var pre2 = document.createElement('span');
        pre2.className = 'affix pre';
        pre2.textContent = '$';
        w2.appendChild(pre2);
      }
      var i2 = document.createElement('input');
      i2.id = 'lot-' + idx + '-qty';
      i2.type = 'text';
      i2.inputMode = 'decimal';
      i2.autocomplete = 'off';
      i2.placeholder = state.avgMode === 'qty' ? '100' : '1,000';
      i2.setAttribute('data-lot-field', 'qty');
      i2.setAttribute('data-lot-index', String(idx));
      i2.value = lot.qty;
      w2.appendChild(i2);
      f2.appendChild(l2); f2.appendChild(w2);

      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'btn-remove';
      rm.setAttribute('data-remove-lot', String(idx));
      rm.setAttribute('aria-label', t('avg.removeLot'));
      rm.innerHTML = '&times;';
      rm.disabled = state.lots.length <= 1;

      row.appendChild(f1); row.appendChild(f2); row.appendChild(rm);
      box.appendChild(row);
    });
  }

  var AV_OUT = ['av-out-qty', 'av-out-cost', 'av-out-added', 'av-out-change', 'av-out-current'];

  function readAverage() {
    return {
      mode: state.avgMode,
      qty: $('av-qty').value,
      avgPrice: $('av-avg').value,
      current: $('av-current').value,
      lots: state.lots
    };
  }

  function renderAverage() {
    var r = core.averageDown(readAverage());
    var hero = $('av-out-avg');

    // field highlighting
    markInvalid(['av-qty', 'av-avg', 'av-current'], []);
    Array.prototype.forEach.call(document.querySelectorAll('[data-lot-field]'), function (el) {
      el.classList.remove('is-invalid');
    });

    if (!r.ok) {
      clearOut(AV_OUT);
      setText('av-out-avg', '—');
      setText('av-out-avg-note', '');
      if (hero) hero.classList.remove('is-gain', 'is-loss');
      var first = (r.errors || [])[0];
      if (first) {
        if (first.row === null || first.row === undefined) {
          if (first.key === 'err.holdAvg') markInvalid(['av-avg'], ['av-avg']);
          if (first.key === 'err.holdQty') markInvalid(['av-qty'], ['av-qty']);
        } else {
          var target = document.querySelector('[data-lot-field="' + (first.key === 'err.price' ? 'price' : 'qty') + '"][data-lot-index="' + first.row + '"]');
          if (target) target.classList.add('is-invalid');
        }
      }
      setMsg('av-msg', r.empty ? t('msg.enterAverage') : t(first ? first.key : 'err.noLots'), r.empty ? null : 'is-error');
      return;
    }

    setMsg('av-msg', '');
    setText('av-out-avg', money(r.newAvg));
    setText('av-out-qty', qty(r.totalQty));
    setText('av-out-cost', money(r.totalCost));
    setText('av-out-added', money(r.addedCost));

    var changeEl = $('av-out-change');
    setText('av-out-change', r.avgChangePct === null ? '—' : pct(r.avgChangePct, true));
    if (changeEl) {
      changeEl.classList.remove('is-gain', 'is-loss', 'is-muted');
      if (r.avgChangePct === null) changeEl.classList.add('is-muted');
      else changeEl.classList.add(r.avgChangePct < 0 ? 'is-gain' : (r.avgChangePct > 0 ? 'is-loss' : 'is-muted'));
    }

    var curEl = $('av-out-current');
    setText('av-out-current', r.fromCurrentPct === null ? '—' : pct(r.fromCurrentPct, true));
    setTone(curEl, r.fromCurrentPct);

    if (r.fromCurrentPct === null) {
      setText('av-out-avg-note', '');
    } else if (r.fromCurrentPct < 0) {
      setText('av-out-avg-note', t('msg.needRise', { v: Math.abs(r.fromCurrentPct).toFixed(2) }));
    } else {
      setText('av-out-avg-note', t('msg.aboveAvg', { v: r.fromCurrentPct.toFixed(2) }));
    }
  }

  /* ---- 3. profit / loss rendering ---- */
  var PN_OUT = ['pn-out-gross', 'pn-out-fees', 'pn-out-roi', 'pn-out-be'];

  function readPnl() {
    var sel = $('pn-feebasis');
    return {
      direction: state.dirs.pnl,
      entry: $('pn-entry').value,
      exit: $('pn-exit').value,
      qty: $('pn-qty').value,
      fee: $('pn-fee').value,
      feeBasis: sel ? sel.value : 'perSide'
    };
  }

  var PN_FIELDS = {
    'err.entry': ['pn-entry'],
    'err.exit': ['pn-exit'],
    'err.qty': ['pn-qty'],
    'err.fee': ['pn-fee']
  };
  var PN_ALL = ['pn-entry', 'pn-exit', 'pn-qty', 'pn-fee'];

  function renderPnl() {
    var r = core.pnl(readPnl());
    var hero = $('pn-out-net');

    if (!r.ok) {
      clearOut(PN_OUT);
      setText('pn-out-net', '—');
      setText('pn-out-net-note', '');
      if (hero) hero.classList.remove('is-gain', 'is-loss');
      var bad = [];
      (r.errors || []).forEach(function (k) { bad = bad.concat(PN_FIELDS[k] || []); });
      markInvalid(PN_ALL, r.empty ? [] : bad);
      setMsg('pn-msg', r.empty ? t('msg.enterPnl') : t(r.errors[0]), r.empty ? null : 'is-error');
      return;
    }

    markInvalid(PN_ALL, []);
    setMsg('pn-msg', '');
    setText('pn-out-net', money(r.net));
    if (hero) {
      hero.classList.remove('is-gain', 'is-loss');
      hero.classList.add(r.net > 0 ? 'is-gain' : (r.net < 0 ? 'is-loss' : 'is-muted'));
    }
    setText('pn-out-net-note', t('msg.afterFees'));
    setText('pn-out-gross', money(r.gross));
    setTone($('pn-out-gross'), r.gross);
    setText('pn-out-fees', money(r.fees));
    var roiEl = $('pn-out-roi');
    setText('pn-out-roi', r.roi === null ? '—' : pct(r.roi, true));
    setTone(roiEl, r.roi);
    setText('pn-out-be', money(r.breakeven));
  }

  /* ---- input wiring ---- */
  function clean(el) {
    var v = el.value;
    var c = v.replace(/[^\d.,\-]/g, '');
    if (c !== v) el.value = c;
  }

  /** Reformat a value with thousands separators when the field loses focus. */
  function formatOnBlur(el) {
    var raw = el.value.trim();
    if (!raw) return false;
    if (!/^-?[\d.,]+$/.test(raw.replace(/[\s$₩€£]/g, ''))) return false;
    var n = core.num(raw);
    if (!isFinite(n)) return false;
    var digits = raw.replace(/[^0-9.]/g, '');
    var dec = digits.indexOf('.') > -1 ? Math.min(digits.split('.')[1].length, 8) : 0;
    var parts = Math.abs(n).toFixed(dec).split('.');
    parts[0] = group(parts[0]);
    var out = (n < 0 ? '-' : '') + parts.join('.');
    if (out === el.value) return false;
    el.value = out;
    return true;
  }

  document.addEventListener('focusout', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT') return;
    var isLot = el.hasAttribute('data-lot-field');
    if (!isLot && !el.hasAttribute('data-calc')) return;
    if (!formatOnBlur(el)) return;
    if (isLot) {
      var idx = Number(el.getAttribute('data-lot-index'));
      if (state.lots[idx]) state.lots[idx][el.getAttribute('data-lot-field')] = el.value;
      renderAverage();
    } else {
      var calc = el.getAttribute('data-calc');
      if (calc === 'position') renderPosition();
      else if (calc === 'average') renderAverage();
      else if (calc === 'pnl') renderPnl();
    }
    save();
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT') return;

    if (el.hasAttribute('data-lot-field')) {
      clean(el);
      var idx = Number(el.getAttribute('data-lot-index'));
      var field = el.getAttribute('data-lot-field');
      if (state.lots[idx]) state.lots[idx][field] = el.value;
      renderAverage();
      save();
      return;
    }
    if (el.hasAttribute('data-calc')) {
      clean(el);
      var calc = el.getAttribute('data-calc');
      if (calc === 'position') renderPosition();
      else if (calc === 'average') renderAverage();
      else if (calc === 'pnl') renderPnl();
      save();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'pn-feebasis') { renderPnl(); save(); }
  });

  document.addEventListener('click', function (e) {
    var rm = e.target.closest && e.target.closest('[data-remove-lot]');
    if (rm) {
      var i = Number(rm.getAttribute('data-remove-lot'));
      if (state.lots.length > 1) {
        state.lots.splice(i, 1);
        renderLots();
        renderAverage();
        save();
      }
      return;
    }
    var reset = e.target.closest && e.target.closest('[data-reset]');
    if (reset) {
      var which = reset.getAttribute('data-reset');
      if (which === 'position') {
        PS_ALL.forEach(function (id) { $(id).value = ''; });
        renderPosition();
      } else if (which === 'average') {
        ['av-qty', 'av-avg', 'av-current'].forEach(function (id) { $(id).value = ''; });
        state.lots = [{ price: '', qty: '' }];
        renderLots();
        renderAverage();
      } else if (which === 'pnl') {
        PN_ALL.forEach(function (id) { $(id).value = ''; });
        renderPnl();
      }
      save();
    }
  });

  var addBtn = $('add-lot');
  if (addBtn) {
    addBtn.addEventListener('click', function () {
      if (state.lots.length >= 12) return;
      state.lots.push({ price: '', qty: '' });
      renderLots();
      renderAverage();
      save();
      var inputs = document.querySelectorAll('[data-lot-field="price"]');
      var last = inputs[inputs.length - 1];
      if (last) last.focus();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (btn) {
    btn.addEventListener('click', function () { setLang(btn.getAttribute('data-lang')); });
  });

  /* ---- boot ---- */
  var yearEl = $('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  restore();                 // may set language + inputs
  applyI18n();
  syncSegments();
  renderLots();
  renderPosition();
  renderAverage();
  renderPnl();
})();
