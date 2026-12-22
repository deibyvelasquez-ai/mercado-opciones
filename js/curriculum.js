window.OA = window.OA || {};

window.OA.LEVELS = [
  {
    id: "beginner",
    num: "01",
    name_es: "Beginner · Principiante",
    name_en: "Beginner",
    desc_es: "Fundamentos del mercado de opciones, CALL vs PUT, primas, dinero y riesgos básicos.",
    desc_en: "Options market fundamentals, CALL vs PUT, premiums, moneyness, and contract mechanics.",
    syllabus_es: [
      "Introducción al mercado de opciones",
      "Diferencias entre CALL y PUT",
      "Strike Price y Expiration Date",
      "Premium, Intrinsic Value y Time Value",
      "In The Money, At The Money y Out Of The Money",
      "Riesgos y funcionamiento de los contratos"
    ],
    syllabus_en: [
      "Introduction to the options market",
      "Differences between CALL and PUT",
      "Strike Price and Expiration Date",
      "Premium, Intrinsic Value, and Time Value",
      "In The Money, At The Money, and Out Of The Money",
      "Contract mechanics and risk profiles"
    ]
  },
  {
    id: "intermediate",
    num: "02",
    name_es: "Intermediate · Intermedio",
    name_en: "Intermediate",
    desc_es: "Estrategias generadoras de ingresos, spreads verticales, volatilidad implícita y las Griegas.",
    desc_en: "Income strategies, vertical spreads, implied volatility, and the Option Greeks.",
    syllabus_es: [
      "Covered Calls",
      "Cash Secured Puts",
      "Bull Call Spreads",
      "Bear Put Spreads",
      "Implied Volatility (Volatilidad Implícita)",
      "Greeks: Delta, Gamma, Theta y Vega"
    ],
    syllabus_en: [
      "Covered Calls",
      "Cash-Secured Puts",
      "Bull Call Spreads",
      "Bear Put Spreads",
      "Implied Volatility",
      "Greeks: Delta, Gamma, Theta, and Vega"
    ]
  },
  {
    id: "advanced",
    num: "03",
    name_es: "Advanced · Avanzado",
    name_en: "Advanced",
    desc_es: "Estrategias combinadas de rango y volatilidad junto con gestión integral del riesgo de cartera.",
    desc_en: "Multi-leg range and volatility structures alongside portfolio risk management.",
    syllabus_es: [
      "Iron Condor",
      "Iron Butterfly",
      "Calendar Spreads",
      "Diagonal Spreads",
      "Volatility Strategies",
      "Portfolio Risk Management"
    ],
    syllabus_en: [
      "Iron Condor",
      "Iron Butterfly",
      "Calendar Spreads",
      "Diagonal Spreads",
      "Volatility Strategies",
      "Portfolio Risk Management"
    ]
  }
];

window.OA.LESSONS = [
  {
    id: "b-01",
    level: "beginner",
    order: 1,
    durationMin: 10,
    title_es: "Lección 1 · Introducción al mercado de opciones",
    title_en: "Lesson 1 · Introduction to the Options Market",
    summary_es: "Qué es un contrato de opciones, por qué existe como herramienta de cobertura o apalancamiento y el multiplicador de 100.",
    summary_en: "What an options contract is, why traders use it for hedging or defined-risk exposure, and the 100-share multiplier.",
    objectives_es: [
      "Definir qué es un contrato derivado de opción financiera.",
      "Comprender el rol del multiplicador estándar (100 acciones por contrato).",
      "Diferenciar entre derecho (comprador) y obligación (vendedor)."
    ],
    objectives_en: [
      "Define what a financial option derivative contract is.",
      "Understand the standard 100-share contract multiplier.",
      "Distinguish between the buyer's right and the seller's obligation."
    ],
    body_es: [
      "Una opción financiera es un contrato que otorga a su comprador el derecho —pero nunca la obligación— de comprar o vender un activo subyacente (como acciones o ETFs) a un precio pactado antes o en una fecha límite.",
      "En acciones estadounidenses, cada contrato estándar representa 100 acciones del activo subyacente. Por eso, si ves una prima cotizada a $2.50 por acción, el coste total de 1 contrato es $2.50 × 100 = $250.",
      "El comprador paga una prima para obtener ese derecho y limita su pérdida máxima a dicha prima. El vendedor cobra la prima por adelantado y asume la obligación de cumplir si el comprador ejerce."
    ],
    body_en: [
      "A financial option is a contract giving the buyer the right — never the obligation — to buy or sell an underlying asset (such as a stock or ETF) at an agreed price on or before an expiration date.",
      "For standard US equity options, one contract controls 100 shares of the underlying asset. Therefore, an option quoted at $2.50 per share costs $2.50 × 100 = $250 per contract.",
      "The buyer pays a premium for this flexibility and caps maximum loss at that premium. The seller collects the premium upfront and takes on the obligation to fulfill the contract if assigned."
    ],
    example_es: "Si una prima hipotética vale $3.00 y compras 2 contratos sobre un ETF demo, tu desembolso total será 2 × 100 × $3.00 = $600.",
    example_en: "If a hypothetical premium is $3.00 and you buy 2 contracts on a demo ETF, your total outlay is 2 × 100 × $3.00 = $600.",
    terms: [
      ["Activo subyacente", "Underlying Asset"],
      ["Contrato (×100)", "Contract (×100)"],
      ["Prima", "Premium"]
    ],
    diagramType: "multiplier",
    quiz: {
      q_es: "Si compras 1 contrato de opción cuya prima es $4.20, ¿cuánto pagas en total?",
      q_en: "If you buy 1 option contract with a $4.20 premium, what is your total cost?",
      options_es: ["$4.20", "$42.00", "$420.00", "$4,200.00"],
      options_en: ["$4.20", "$42.00", "$420.00", "$4,200.00"],
      correctIndex: 2,
      explain_es: "Cada contrato estándar equivale a 100 acciones: $4.20 × 100 = $420.00.",
      explain_en: "One standard contract represents 100 shares: $4.20 × 100 = $420.00."
    }
  },
  {
    id: "b-02",
    level: "beginner",
    order: 2,
    durationMin: 12,
    title_es: "Lección 2 · Diferencias entre CALL y PUT",
    title_en: "Lesson 2 · CALL vs PUT Options",
    summary_es: "Cuándo usar una opción de compra (CALL) y cuándo una opción de venta (PUT), tanto comprando como vendiendo.",
    summary_en: "When to use a Call Option versus a Put Option, and how the payoff flips between buyer and seller.",
    objectives_es: [
      "Distinguir el derecho que otorga una CALL frente a una PUT.",
      "Identificar qué escenario favorece al comprador de CALL y al comprador de PUT.",
      "Calcular el punto de equilibrio básico al vencimiento."
    ],
    objectives_en: [
      "Distinguish the right granted by a CALL versus a PUT.",
      "Identify which market direction favors a Call buyer versus a Put buyer.",
      "Compute basic break-even prices at expiration."
    ],
    body_es: [
      "Una Opción de Compra (CALL) otorga el derecho a COMPRAR el activo al precio de ejercicio (Strike). Quien compra una CALL espera que el precio del subyacente suba por encima del Strike más la prima pagada.",
      "Una Opción de Venta (PUT) otorga el derecho a VENDER el activo al Strike. Quien compra una PUT busca beneficiarse si el precio cae o proteger una cartera de acciones ante caídas.",
      "Recuerda: comprar una PUT no es lo mismo que vender una CALL. Al comprar una PUT tu pérdida máxima está limitada a la prima, mientras que vender una CALL sin cobertura expone a riesgo teórico ilimitado."
    ],
    body_en: [
      "A Call Option grants the right to BUY the underlying asset at the Strike Price. A Call buyer expects the underlying price to rise above Strike + Premium.",
      "A Put Option grants the right to SELL the underlying asset at the Strike Price. A Put buyer benefits from downside moves or uses Puts as portfolio insurance.",
      "Keep in mind: buying a Put is very different from selling a naked Call. A Put buyer's loss is capped at the premium, whereas an uncovered short Call carries uncapped upside risk."
    ],
    example_es: "Ejemplo del Blueprint (Demo): Compras 1 AAPL CALL Strike $200 con prima de $5 ($500 coste). Tu punto de equilibrio al vencimiento es $200 + $5 = $205.",
    example_en: "Blueprint Example (Demo): Buy 1 AAPL $200 Strike CALL for a $5 premium ($500 cost). Your break-even at expiration is $200 + $5 = $205.",
    terms: [
      ["Opción de compra", "Call Option"],
      ["Opción de venta", "Put Option"],
      ["Punto de equilibrio", "Break-even Point"]
    ],
    diagramType: "call_put",
    quiz: {
      q_es: "Compras una CALL Strike $150 pagando una prima de $6. ¿Cuál es tu punto de equilibrio al vencimiento?",
      q_en: "You buy a $150 Strike CALL for a $6 premium. What is your break-even at expiration?",
      options_es: ["$144", "$150", "$156", "$160"],
      options_en: ["$144", "$150", "$156", "$160"],
      correctIndex: 2,
      explain_es: "Para una Long Call, Break-even = Strike + Prima = $150 + $6 = $156.",
      explain_en: "For a Long Call, Break-even = Strike + Premium = $150 + $6 = $156."
    }
  },
  {
    id: "b-03",
    level: "beginner",
    order: 3,
    durationMin: 11,
    title_es: "Lección 3 · Strike Price y Expiration Date",
    title_en: "Lesson 3 · Strike Price & Expiration Date",
    summary_es: "Cómo elegir el precio de ejercicio y la fecha de vencimiento adecuados según el horizonte temporal.",
    summary_en: "How strike selection and expiration dates shape probability, cost, and time decay.",
    objectives_es: [
      "Interpretar el Strike Price dentro de una cadena de opciones.",
      "Entender cómo afecta una fecha de vencimiento más lejana a la prima.",
      "Diferenciar opciones semanales, mensuales y LEAPS."
    ],
    objectives_en: [
      "Read Strike Prices in an options chain.",
      "Understand how longer expiration dates increase option premiums.",
      "Distinguish weekly, monthly, and long-term (LEAPS) expirations."
    ],
    body_es: [
      "El Precio de Ejercicio (Strike Price) es el nivel fijo al que puede comprarse o venderse el activo. A mayor distancia favorable respecto al precio actual, más cara o más barata será la prima.",
      "La Fecha de Vencimiento (Expiration Date) marca el fin del contrato. Cuanto más tiempo falta hasta el vencimiento (DTE, Days To Expiration), mayor incertidumbre existe y por tanto mayor es la prima que cuesta el contrato.",
      "Un error habitual de principiantes es comprar opciones muy cercanas al vencimiento por ser 'baratas': pierden valor temporal muy rápido si el movimiento esperado no ocurre de inmediato."
    ],
    body_en: [
      "The Strike Price is the fixed level at which the asset can be bought or sold. Its distance from the current spot price directly determines intrinsic value and probability.",
      "The Expiration Date marks the contract's final day. More Days To Expiration (DTE) mean more time for price movement, which increases the option's cost.",
      "A common beginner mistake is buying short-dated options just because they look 'cheap': time decay accelerates sharply near expiration."
    ],
    example_es: "Entre dos CALL Strike $100 sobre el mismo activo demo a $100: la que vence en 7 días podría cotizar a $1.40, mientras la de 60 días podría valer $4.30 por el mayor tiempo disponible.",
    example_en: "Between two $100 Strike CALLs on a $100 demo stock: the 7-day option might trade at $1.40 while the 60-day option trades at $4.30 due to extra time value.",
    terms: [
      ["Precio de ejercicio", "Strike Price"],
      ["Fecha de vencimiento", "Expiration Date"],
      ["Días al vencimiento", "Days To Expiration (DTE)"]
    ],
    diagramType: "time_decay",
    quiz: {
      q_es: "Manteniendo todo lo demás igual, ¿qué contrato tiene una prima más alta?",
      q_en: "All else equal, which contract carries a higher premium?",
      options_es: [
        "El que vence en 5 días",
        "El que vence en 90 días",
        "Ambos cuestan exactamente lo mismo",
        "Depende solo del nombre del broker"
      ],
      options_en: [
        "One expiring in 5 days",
        "One expiring in 90 days",
        "Both cost exactly the same",
        "It depends only on the broker"
      ],
      correctIndex: 1,
      explain_es: "A mayor tiempo hasta el vencimiento, mayor probabilidad de movimiento y mayor valor temporal en la prima.",
      explain_en: "More time until expiration provides greater opportunity for movement, increasing time value."
    }
  },
  {
    id: "b-04",
    level: "beginner",
    order: 4,
    durationMin: 12,
    title_es: "Lección 4 · Prima, Valor Intrínseco y Valor Temporal",
    title_en: "Lesson 4 · Premium, Intrinsic Value & Time Value",
    summary_es: "Descomposición matemática de la prima de una opción en valor real inmediato y valor extrínseco.",
    summary_en: "Breaking down an option's premium into immediate exercise value and extrinsic time value.",
    objectives_es: [
      "Calcular el Valor Intrínseco de cualquier CALL o PUT.",
      "Despejar el Valor Temporal a partir de la prima total.",
      "Entender qué ocurre con el valor temporal el día del vencimiento."
    ],
    objectives_en: [
      "Calculate Intrinsic Value for any CALL or PUT.",
      "Isolate Time (Extrinsic) Value from total premium.",
      "Understand why extrinsic value reaches zero at expiration."
    ],
    body_es: [
      "Toda prima se compone de dos partes: Prima = Valor Intrínseco + Valor Temporal (Extrínseco).",
      "El Valor Intrínseco es lo que valdría la opción si venciera en este mismo instante. Para una CALL es max(0, Precio - Strike). Para una PUT es max(0, Strike - Precio). Nunca puede ser negativo.",
      "El Valor Temporal representa la expectativa de que la opción gane más valor antes de expirar. Al llegar al vencimiento, el valor temporal desaparece por completo (se vuelve $0)."
    ],
    body_en: [
      "Every option premium equals: Premium = Intrinsic Value + Time (Extrinsic) Value.",
      "Intrinsic Value is what the option would be worth if exercised right now: max(0, Spot - Strike) for a Call, and max(0, Strike - Spot) for a Put. It can never be negative.",
      "Time Value reflects remaining time and implied volatility. At the moment of expiration, time value decays completely to $0."
    ],
    example_es: "Acción demo en $108, CALL Strike $100 cotizando a $10.50: Valor Intrínseco = $108 - $100 = $8.00. Valor Temporal = $10.50 - $8.00 = $2.50.",
    example_en: "Demo stock at $108, $100 Strike CALL priced at $10.50: Intrinsic Value = $108 - $100 = $8.00. Time Value = $10.50 - $8.00 = $2.50.",
    terms: [
      ["Valor intrínseco", "Intrinsic Value"],
      ["Valor temporal", "Time Value"],
      ["Prima", "Premium"]
    ],
    diagramType: "intrinsic",
    quiz: {
      q_es: "El subyacente cotiza a $92 y tienes una PUT Strike $100 cuya prima es $10. ¿Cuál es su valor temporal?",
      q_en: "The underlying trades at $92 and a $100 Strike PUT costs $10. What is its Time Value?",
      options_es: ["$8.00", "$2.00", "$10.00", "$0.00"],
      options_en: ["$8.00", "$2.00", "$10.00", "$0.00"],
      correctIndex: 1,
      explain_es: "Valor Intrínseco PUT = $100 - $92 = $8.00. Valor Temporal = $10.00 - $8.00 = $2.00.",
      explain_en: "Put Intrinsic Value = $100 - $92 = $8.00. Time Value = $10.00 - $8.00 = $2.00."
    }
  },
  {
    id: "b-05",
    level: "beginner",
    order: 5,
    durationMin: 10,
    title_es: "Lección 5 · ITM, ATM y OTM (Moneyness)",
    title_en: "Lesson 5 · ITM, ATM & OTM (Moneyness)",
    summary_es: "Clasificación de los strikes respecto al precio actual del subyacente y su impacto en probabilidad y coste.",
    summary_en: "Classifying strikes relative to spot price and understanding probability vs cost trade-offs.",
    objectives_es: [
      "Clasificar una CALL o PUT como In The Money, At The Money u Out Of The Money.",
      "Relacionar el moneyness con la presencia de valor intrínseco.",
      "Evitar confusiones comunes al comparar CALL y PUT."
    ],
    objectives_en: [
      "Classify any CALL or PUT as ITM, ATM, or OTM.",
      "Link moneyness to the presence of intrinsic value.",
      "Avoid common reversals between Call and Put moneyness."
    ],
    body_es: [
      "In The Money (ITM): opciones con valor intrínseco positivo. En una CALL ocurre cuando Precio > Strike; en una PUT cuando Precio < Strike.",
      "At The Money (ATM): cuando el Strike es prácticamente igual al precio actual del activo. Aquí suele concentrarse el mayor valor temporal en dólares.",
      "Out Of The Money (OTM): opciones sin valor intrínseco (solo valor temporal). Si el precio no se mueve a favor antes del vencimiento, expiran con valor $0."
    ],
    body_en: [
      "In The Money (ITM): contracts with positive intrinsic value. For a Call, Spot > Strike; for a Put, Spot < Strike.",
      "At The Money (ATM): Strike is right near the current Spot price, typically carrying the highest dollar amount of extrinsic value.",
      "Out Of The Money (OTM): contracts with zero intrinsic value. If the underlying fails to cross the strike before expiration, they expire worthless."
    ],
    example_es: "Con AAPL demo en $200: la CALL $190 es ITM ($10 intrínseco), la CALL $200 es ATM y la CALL $210 es OTM. Para PUT es al revés: la PUT $210 es ITM y la $190 es OTM.",
    example_en: "With demo AAPL at $200: the $190 CALL is ITM ($10 intrinsic), the $200 CALL is ATM, and the $210 CALL is OTM. For PUTs it reverses: $210 PUT is ITM and $190 PUT is OTM.",
    terms: [
      ["Dentro del dinero", "In The Money (ITM)"],
      ["En el dinero", "At The Money (ATM)"],
      ["Fuera del dinero", "Out Of The Money (OTM)"]
    ],
    diagramType: "moneyness",
    quiz: {
      q_es: "Si una acción cotiza a $50, ¿cómo se clasifica una opción PUT con Strike $45?",
      q_en: "If a stock trades at $50, how is a $45 Strike PUT classified?",
      options_es: ["In The Money (ITM)", "At The Money (ATM)", "Out Of The Money (OTM)", "Expirada"],
      options_en: ["In The Money (ITM)", "At The Money (ATM)", "Out Of The Money (OTM)", "Expired"],
      correctIndex: 2,
      explain_es: "El derecho de vender a $45 cuando el mercado paga $50 no tiene valor intrínseco: está Out Of The Money (OTM).",
      explain_en: "The right to sell at $45 when the asset trades at $50 has no intrinsic value: it is Out Of The Money (OTM)."
    }
  },
  {
    id: "b-06",
    level: "beginner",
    order: 6,
    durationMin: 12,
    title_es: "Lección 6 · Riesgos y funcionamiento de los contratos",
    title_en: "Lesson 6 · Contract Mechanics & Risk Management",
    summary_es: "Liquidez, Open Interest, bid-ask spread, asignación y control de tamaño de posición.",
    summary_en: "Liquidity, Open Interest, bid-ask spreads, assignment risk, and position sizing.",
    objectives_es: [
      "Leer Volumen e Interés Abierto (Open Interest) para evaluar liquidez.",
      "Comprender el impacto del diferencial Bid-Ask.",
      "Aplicar reglas básicas de gestión del riesgo al practicar."
    ],
    objectives_en: [
      "Read Volume and Open Interest to evaluate contract liquidity.",
      "Understand bid-ask spread slippage.",
      "Apply foundational risk-sizing principles while practicing."
    ],
    body_es: [
      "Antes de operar cualquier contrato real o simulado, conviene observar la liquidez: un Interés Abierto (Open Interest) elevado y un diferencial estrecho entre Bid (precio de compra) y Ask (precio de venta) reducen costes implícitos.",
      "No es obligatorio esperar al vencimiento: la mayoría de los contratos de opciones se cierran anticipadamente realizando la operación inversa en el mercado antes de expirar.",
      "En términos de riesgo, un comprador nunca pierde más que la prima pagada, pero puede perder el 100% de esa prima si el escenario no se cumple. Por ello el tamaño de posición respecto al capital total es clave."
    ],
    body_en: [
      "Liquidity matters: high Open Interest and tight Bid-Ask spreads reduce friction when entering or exiting contracts.",
      "You rarely have to hold until expiration: most option positions are closed early by executing the offsetting trade before expiry.",
      "While an option buyer's loss is capped at the premium paid, losing 100% of a contract's premium is common if a thesis fails — making position sizing essential."
    ],
    example_es: "Si tienes una cuenta demo de $10,000 y arriesgas máximo 2% ($200) por idea educativa, una sola mala operación nunca compromete tu capacidad de seguir aprendiendo.",
    example_en: "With a $10,000 demo account, risking at most 2% ($200) per educational idea prevents a single losing trade from derailing your account.",
    terms: [
      ["Interés abierto", "Open Interest"],
      ["Horquilla compra-venta", "Bid-Ask Spread"],
      ["Asignación", "Assignment"]
    ],
    diagramType: "risk_sizing",
    quiz: {
      q_es: "¿Qué indica un Interés Abierto (Open Interest) elevado en un strike?",
      q_en: "What does high Open Interest on a strike indicate?",
      options_es: [
        "Que el precio subirá con seguridad",
        "Mayor cantidad de contratos vigentes abiertos y generalmente mejor liquidez",
        "Que la opción no tiene fecha de vencimiento",
        "Que está garantizado un dividendo"
      ],
      options_en: [
        "Price is guaranteed to rise",
        "More outstanding active contracts and generally better liquidity",
        "The option has no expiration date",
        "A dividend is guaranteed"
      ],
      correctIndex: 1,
      explain_es: "Open Interest mide el total de contratos abiertos no cerrados, reflejando participación y liquidez.",
      explain_en: "Open Interest measures total outstanding contracts, reflecting market participation and liquidity."
    }
  },
  {
    id: "i-01",
    level: "intermediate",
    order: 7,
    durationMin: 14,
    title_es: "Lección 7 · Covered Calls y Cash-Secured Puts",
    title_en: "Lesson 7 · Covered Calls & Cash-Secured Puts",
    summary_es: "Dos estrategias clásicas de generación de prima con riesgo respaldado por acciones o efectivo.",
    summary_en: "Two foundational income strategies backed either by 100 shares or full cash collateral.",
    objectives_es: [
      "Estructurar una Covered Call sobre 100 acciones.",
      "Entender cómo una Cash-Secured Put puede servir para entrar en un activo.",
      "Identificar el coste de oportunidad y riesgo bajista de ambas."
    ],
    objectives_en: [
      "Structure a Covered Call over 100 underlying shares.",
      "Understand how a Cash-Secured Put acts as a paid limit order.",
      "Identify downside risk and capped upside trade-offs."
    ],
    body_es: [
      "En una Covered Call posees 100 acciones y vendes 1 CALL OTM. Cobras la prima de inmediato, amortiguando ligeramente caídas, a cambio de aceptar vender tus acciones al Strike si suben por encima.",
      "En una Cash-Secured Put mantienes el efectivo necesario (Strike × 100) y vendes 1 PUT OTM. Si el precio queda por encima del Strike, conservas la prima; si cae por debajo, te asignan las 100 acciones al precio Strike menos la prima cobrada.",
      "Ambas estrategias tienen un perfil de riesgo equivalente en el mismo Strike y demuestran que las opciones también sirven para gestionar precios de entrada y salida."
    ],
    body_en: [
      "In a Covered Call, you own 100 shares and sell 1 OTM Call. You collect premium upfront, slightly cushioning small dips, in exchange for capping your upside at the Call strike.",
      "In a Cash-Secured Put, you reserve cash equal to Strike × 100 and sell 1 OTM Put. If the stock stays above the strike, you keep the premium; if it drops below, you acquire 100 shares at an effective discount.",
      "Both strategies share comparable risk profiles at the same strike and illustrate how options help structure disciplined entries and exits."
    ],
    example_es: "Posees 100 acciones demo a $100 y vendes 1 CALL Strike $105 por $2.20 ($220 ingreso). Tu beneficio máximo si supera $105 es ($5 + $2.20) × 100 = $720.",
    example_en: "Hold 100 demo shares at $100 and sell 1 $105 CALL for $2.20 ($220 credit). Max profit above $105 is ($5 + $2.20) × 100 = $720.",
    terms: [
      ["Call cubierta", "Covered Call"],
      ["Put asegurada en efectivo", "Cash-Secured Put"],
      ["Prima cobrada", "Credit Received"]
    ],
    diagramType: "covered_call",
    quiz: {
      q_es: "En una Covered Call (100 acciones compradas a $50 + 1 Call vendida Strike $55 por $2), ¿cuál es el punto de equilibrio?",
      q_en: "In a Covered Call (100 shares bought at $50 + 1 short $55 Call for $2), what is the break-even?",
      options_es: ["$48", "$52", "$55", "$57"],
      options_en: ["$48", "$52", "$55", "$57"],
      correctIndex: 0,
      explain_es: "La prima cobrada ($2) reduce tu precio base de $50 a $48.",
      explain_en: "The $2 credit lowers your effective cost basis from $50 down to $48."
    }
  },
  {
    id: "i-02",
    level: "intermediate",
    order: 8,
    durationMin: 15,
    title_es: "Lección 8 · Spreads Verticales y las Griegas (Delta, Theta, Vega)",
    title_en: "Lesson 8 · Vertical Spreads & The Greeks",
    summary_es: "Cómo combinar compra y venta en Bull Call / Bear Put Spreads y medir sensibilidad con Delta, Gamma, Theta y Vega.",
    summary_en: "Combining long and short options in vertical spreads and measuring sensitivity via Delta, Gamma, Theta, and Vega.",
    objectives_es: [
      "Construir un Bull Call Spread y calcular su riesgo/beneficio máximo.",
      "Interpretar Delta, Gamma, Theta y Vega en una posición.",
      "Comprender el impacto de la Volatilidad Implícita (IV)."
    ],
    objectives_en: [
      "Build a Bull Call Spread and compute its max risk and max reward.",
      "Interpret Delta, Gamma, Theta, and Vega for a position.",
      "Understand how Implied Volatility (IV) affects option prices."
    ],
    body_es: [
      "Un Bull Call Spread consiste en comprar una CALL de strike más bajo y vender simultáneamente una CALL de strike más alto con el mismo vencimiento. La venta financia parte de la compra, reduciendo la pérdida máxima y el impacto negativo de Theta.",
      "Las Griegas miden riesgos: Delta estima cuánto cambia la opción por cada $1 del subyacente; Gamma mide la aceleración de Delta; Theta cuantifica el desgaste diario por el paso del tiempo; Vega mide la sensibilidad ante cambios de Volatilidad Implícita (IV).",
      "Si la IV es muy alta (por ejemplo antes de resultados), las primas están caras y una caída posterior de volatilidad (IV crush) puede restar valor incluso acertando la dirección."
    ],
    body_en: [
      "A Bull Call Spread buys a lower-strike Call and sells a higher-strike Call with the same expiration. The short leg offsets part of the debit, lowering max risk and reducing Theta drag.",
      "The Greeks quantify exposure: Delta estimates price change per $1 underlying move; Gamma measures Delta acceleration; Theta tracks daily time decay; Vega measures sensitivity to Implied Volatility (IV) shifts.",
      "When IV is elevated, premiums are expensive; a sudden drop in IV ('IV crush') can reduce option value even if direction is right."
    ],
    example_es: "Bull Call Spread demo: Compras CALL $100 a $4.50 y vendes CALL $105 a $2.00. Débito neto = $2.50 ($250 riesgo máx.). Ancho del spread = $5.00, luego beneficio máx. = ($5.00 - $2.50) × 100 = $250.",
    example_en: "Demo Bull Call Spread: Buy $100 CALL for $4.50 and sell $105 CALL for $2.00. Net debit = $2.50 ($250 max risk). Spread width is $5.00, so max profit = ($5.00 - $2.50) × 100 = $250.",
    terms: [
      ["Volatilidad implícita", "Implied Volatility"],
      ["Diferencial vertical", "Vertical Spread"],
      ["Desgaste temporal", "Theta Decay"]
    ],
    diagramType: "spread",
    quiz: {
      q_es: "¿Qué Griega mide la pérdida diaria estimada del valor de una opción por el paso del tiempo?",
      q_en: "Which Greek measures the estimated daily option value loss due to the passage of time?",
      options_es: ["Delta", "Gamma", "Theta", "Vega"],
      options_en: ["Delta", "Gamma", "Theta", "Vega"],
      correctIndex: 2,
      explain_es: "Theta representa la tasa de erosión del valor temporal por cada día que transcurre.",
      explain_en: "Theta measures the rate of extrinsic time-value decay per day."
    }
  },
  {
    id: "a-01",
    level: "advanced",
    order: 9,
    durationMin: 16,
    title_es: "Lección 9 · Iron Condor e Iron Butterfly",
    title_en: "Lesson 9 · Iron Condor & Iron Butterfly",
    summary_es: "Estrategias neutrales de 4 patas con riesgo definido diseñadas para mercados laterales o contracción de volatilidad.",
    summary_en: "Defined-risk 4-leg neutral structures built for range-bound markets and volatility contraction.",
    objectives_es: [
      "Ensamblar las 4 patas de un Iron Condor (Bull Put Spread + Bear Call Spread).",
      "Calcular puntos de equilibrio superior e inferior y pérdida máxima.",
      "Diferenciar el perfil de beneficios de Iron Condor frente a Iron Butterfly."
    ],
    objectives_en: [
      "Assemble the 4 legs of an Iron Condor (Bull Put Spread + Bear Call Spread).",
      "Compute upper/lower break-evens and defined maximum loss.",
      "Compare Iron Condor versus Iron Butterfly payoff geometry."
    ],
    body_es: [
      "El Iron Condor combina un crédito alcista (venta de Put Spread OTM por debajo del precio) y un crédito bajista (venta de Call Spread OTM por encima). Se busca que el subyacente permanezca entre los dos strikes vendidos hasta el vencimiento.",
      "Las alas compradas (la Put más baja y la Call más alta) actúan como seguro para que el riesgo esté estrictamente limitado. Pérdida máxima = Ancho del ala mayor − Crédito neto recibido.",
      "En un Iron Butterfly ambos strikes vendidos coinciden ATM en el centro, generando mayor crédito máximo pero con una zona de beneficio más estrecha."
    ],
    body_en: [
      "An Iron Condor pairs a short OTM Put Spread below spot with a short OTM Call Spread above spot. It profits if the underlying stays between the two short strikes through expiration.",
      "The long outer wings strictly cap maximum risk: Max Loss = Wing Width − Net Credit Received.",
      "An Iron Butterfly places both short strikes at the same ATM strike, collecting a larger credit at the cost of a narrower profit zone."
    ],
    example_es: "Iron Condor demo con alas de $5 de ancho y crédito neto de $1.80 ($180): Beneficio máx. = $180. Pérdida máx. = ($5.00 - $1.80) × 100 = $320.",
    example_en: "Demo Iron Condor with $5-wide wings and $1.80 net credit ($180): Max Profit = $180. Max Loss = ($5.00 - $1.80) × 100 = $320.",
    terms: [
      ["Cóndor de hierro", "Iron Condor"],
      ["Crédito neto", "Net Credit"],
      ["Riesgo definido", "Defined Risk"]
    ],
    diagramType: "iron_condor",
    quiz: {
      q_es: "En un Iron Condor con alas de $10 y crédito neto cobrado de $3.20 por acción, ¿cuál es la pérdida máxima por contrato?",
      q_en: "In an Iron Condor with $10-wide wings and a $3.20 net credit per share, what is the max loss per contract?",
      options_es: ["$320", "$680", "$1,000", "Ilimitada"],
      options_en: ["$320", "$680", "$1,000", "Unlimited"],
      correctIndex: 1,
      explain_es: "Pérdida máxima = ($10.00 - $3.20) × 100 = $680.",
      explain_en: "Max Loss = ($10.00 - $3.20) × 100 = $680."
    }
  },
  {
    id: "a-02",
    level: "advanced",
    order: 10,
    durationMin: 16,
    title_es: "Lección 10 · Calendar/Diagonal Spreads y Gestión de Cartera",
    title_en: "Lesson 10 · Calendar/Diagonal Spreads & Portfolio Risk",
    summary_es: "Estrategias entre distintos vencimientos, análisis pre-vencimiento vs vencimiento y control de griegas agregadas.",
    summary_en: "Multi-expiration spreads, pre-expiration vs expiration curves, and portfolio-level Greek balancing.",
    objectives_es: [
      "Entender cómo un Calendar Spread explota diferencias de Theta y Vega entre vencimientos.",
      "Diferenciar el valor estimado pre-vencimiento de la curva final al vencimiento.",
      "Controlar Delta y Vega agregados en una cartera completa."
    ],
    objectives_en: [
      "Understand how Calendar Spreads leverage differing Theta and Vega across expirations.",
      "Distinguish pre-expiration modeled curves from final expiration payoff.",
      "Manage aggregate portfolio Delta and Vega exposure."
    ],
    body_es: [
      "Los Calendar y Diagonal Spreads venden una opción de vencimiento cercano (que pierde Theta rápido) y compran una de vencimiento más lejano (que conserva más Vega). Debido a que sus vencimientos difieren, su perfil de ganancia antes del primer vencimiento es una curva suave estimada mediante modelos como Black-Scholes, no líneas rectas.",
      "Por eso en Strategy Lab siempre distinguimos el resultado exacto al vencimiento del valor teórico estimado antes del vencimiento: cambios en la volatilidad implícita desplazan esa curva intermedia.",
      "A nivel de cartera, los operadores avanzados vigilan el Delta neto (exposición direccional total) y mantienen reservas de liquidez para evitar apalancamientos excesivos."
    ],
    body_en: [
      "Calendar and Diagonal Spreads sell a near-term option (faster Theta decay) against a longer-dated option (higher Vega). Because legs expire on different dates, their payoff prior to the front expiration is a smooth modeled curve rather than straight lines.",
      "That is why Strategy Lab separates exact expiration payoff from estimated pre-expiration value: shifts in implied volatility move the T+0 modeled curve.",
      "At the portfolio level, disciplined traders track net Beta-weighted Delta and keep cash reserves to prevent forced liquidations."
    ],
    example_es: "En Strategy Lab puedes seleccionar cualquier estrategia y mover los controles de DTE (Días al vencimiento) e IV (%) para ver cómo la curva dorada (pre-vencimiento) converge hacia la curva cian (vencimiento).",
    example_en: "In Strategy Lab, adjust the DTE and IV (%) sliders on any structure to observe how the gold pre-expiration curve converges toward the cyan expiration payoff.",
    terms: [
      ["Diferencial calendario", "Calendar Spread"],
      ["Valor pre-vencimiento", "Pre-Expiration Value"],
      ["Gestión de cartera", "Portfolio Risk Management"]
    ],
    diagramType: "pre_expiry",
    quiz: {
      q_es: "¿Por qué la línea de valor antes del vencimiento suele ser curva y distinta al gráfico final de líneas rectas?",
      q_en: "Why is the pre-expiration value line curved and different from the straight-line expiration graph?",
      options_es: [
        "Porque aún incluye valor temporal y sensibilidad a la volatilidad implícita",
        "Porque el gráfico cambia de moneda",
        "Porque las comisiones cambian cada minuto",
        "No existe diferencia alguna"
      ],
      options_en: [
        "Because it still contains extrinsic time value and implied volatility sensitivity",
        "Because the chart switches currency",
        "Because broker fees fluctuate every minute",
        "There is no difference"
      ],
      correctIndex: 0,
      explain_es: "Antes del vencimiento, la opción conserva valor extrínseco dependiente del tiempo restante (Theta) y de la volatilidad (Vega).",
      explain_en: "Prior to expiration, options retain extrinsic value driven by remaining time (Theta) and volatility (Vega)."
    }
  }
];

window.OA.ASSESSMENTS = {
  beginner: [
    {
      id: "qb-1",
      q_es: "¿Cuántas acciones representa normalmente un contrato estándar de opciones sobre acciones en EE. UU.?",
      q_en: "How many shares does one standard US equity option contract represent?",
      options_es: ["10 acciones", "50 acciones", "100 acciones", "1,000 acciones"],
      options_en: ["10 shares", "50 shares", "100 shares", "1,000 shares"],
      correct: 2,
      explain_es: "El multiplicador estándar de contratos sobre acciones es 100.",
      explain_en: "The standard equity option multiplier is 100 shares."
    },
    {
      id: "qb-2",
      q_es: "Un trader compra una opción CALL Strike $200 por una prima de $5. ¿Cuál es su pérdida máxima posible?",
      q_en: "A trader buys a $200 Strike CALL for a $5 premium. What is the maximum possible loss?",
      options_es: ["$200", "$500", "$2,000", "Ilimitada"],
      options_en: ["$200", "$500", "$2,000", "Unlimited"],
      correct: 1,
      explain_es: "El comprador de una opción limita su pérdida a la prima pagada: $5 × 100 = $500.",
      explain_en: "An option buyer's maximum loss is capped at the premium paid: $5 × 100 = $500."
    },
    {
      id: "qb-3",
      q_es: "El activo cotiza a $120. ¿Qué opción está In The Money (ITM)?",
      q_en: "The underlying trades at $120. Which option is In The Money (ITM)?",
      options_es: ["CALL Strike $130", "PUT Strike $110", "CALL Strike $110", "PUT Strike $120"],
      options_en: ["$130 Strike CALL", "$110 Strike PUT", "$110 Strike CALL", "$120 Strike PUT"],
      correct: 2,
      explain_es: "Una CALL está ITM cuando Precio ($120) > Strike ($110), con $10 de valor intrínseco.",
      explain_en: "A CALL is ITM when Spot ($120) > Strike ($110), carrying $10 intrinsic value."
    },
    {
      id: "qb-4",
      q_es: "Si compras una PUT Strike $80 pagando $3.50 de prima, ¿cuál es el punto de equilibrio al vencimiento?",
      q_en: "If you buy an $80 Strike PUT for a $3.50 premium, what is the break-even at expiration?",
      options_es: ["$83.50", "$76.50", "$80.00", "$73.50"],
      options_en: ["$83.50", "$76.50", "$80.00", "$73.50"],
      correct: 1,
      explain_es: "Para Long Put: Break-even = Strike - Prima = $80 - $3.50 = $76.50.",
      explain_en: "For a Long Put: Break-even = Strike - Premium = $80 - $3.50 = $76.50."
    },
    {
      id: "qb-5",
      q_es: "¿Qué sucede con el Valor Temporal (extrínseco) de cualquier opción en el momento exacto del vencimiento?",
      q_en: "What happens to an option's Time (extrinsic) Value at the exact moment of expiration?",
      options_es: ["Se duplica", "Se vuelve $0", "Se convierte en dividendo", "Permanece constante"],
      options_en: ["It doubles", "It becomes $0", "It turns into a dividend", "It stays constant"],
      correct: 1,
      explain_es: "Al expirar no queda tiempo restante, por lo que todo valor extrínseco cae a $0.",
      explain_en: "At expiration no time remains, so extrinsic value decays completely to $0."
    }
  ],
  intermediate: [
    {
      id: "qi-1",
      q_es: "En una estrategia Covered Call, ¿qué combinación de posiciones mantiene el estudiante?",
      q_en: "In a Covered Call strategy, which combination of positions is held?",
      options_es: [
        "100 acciones compradas + 1 CALL vendida",
        "100 acciones compradas + 1 PUT vendida",
        "1 CALL comprada + 1 PUT comprada",
        "Venta de CALL sin acciones"
      ],
      options_en: [
        "100 long shares + 1 short CALL",
        "100 long shares + 1 short PUT",
        "1 long CALL + 1 long PUT",
        "Uncovered short CALL"
      ],
      correct: 0,
      explain_es: "Las 100 acciones respaldan ('cubren') la obligación de la CALL vendida.",
      explain_en: "The 100 shares cover the delivery obligation of the short Call."
    },
    {
      id: "qi-2",
      q_es: "¿Qué Griega mide la sensibilidad del precio de la opción ante un cambio del 1% en la Volatilidad Implícita?",
      q_en: "Which Greek measures sensitivity to a 1 percentage-point change in Implied Volatility?",
      options_es: ["Delta", "Theta", "Vega", "Gamma"],
      options_en: ["Delta", "Theta", "Vega", "Gamma"],
      correct: 2,
      explain_es: "Vega cuantifica el impacto de variaciones en la Volatilidad Implícita.",
      explain_en: "Vega measures option price sensitivity to Implied Volatility shifts."
    },
    {
      id: "qi-3",
      q_es: "Compras un Bull Call Spread: CALL $100 a $6.00 y vendes CALL $110 a $2.50. ¿Cuál es el beneficio máximo por contrato?",
      q_en: "You enter a Bull Call Spread: buy $100 CALL at $6.00 and sell $110 CALL at $2.50. What is max profit per contract?",
      options_es: ["$350", "$650", "$1,000", "$250"],
      options_en: ["$350", "$650", "$1,000", "$250"],
      correct: 1,
      explain_es: "Débito neto = $3.50. Ancho = $10.00. Beneficio máx = ($10 - $3.50) × 100 = $650.",
      explain_en: "Net debit = $3.50. Width = $10.00. Max profit = ($10 - $3.50) × 100 = $650."
    },
    {
      id: "qi-4",
      q_es: "Si tienes una opción con Delta = +0.55 y el subyacente sube $1 (ceteris paribus), ¿cuánto sube aproximadamente la prima?",
      q_en: "If an option has Delta = +0.55 and the underlying rises $1 (all else equal), roughly how much does the premium increase?",
      options_es: ["$0.05", "$0.55", "$5.50", "$55.00"],
      options_en: ["$0.05", "$0.55", "$5.50", "$55.00"],
      correct: 1,
      explain_es: "Delta representa el cambio aproximado en dólares por cada $1 que se mueve el subyacente.",
      explain_en: "Delta approximates the dollar change in option price per $1 move in the underlying."
    },
    {
      id: "qi-5",
      q_es: "¿Para qué se utiliza principalmente una Cash-Secured Put?",
      q_en: "What is a Cash-Secured Put primarily used for?",
      options_es: [
        "Cobrar prima o adquirir acciones con descuento manteniendo efectivo de respaldo",
        "Apalancarse sin efectivo",
        "Apostar a un rally explosivo ilimitado",
        "Evitar cualquier fecha de vencimiento"
      ],
      options_en: [
        "Collect premium or acquire shares at a discount while holding cash collateral",
        "Trade with zero collateral",
        "Capture unlimited upside rallies",
        "Avoid expiration dates"
      ],
      correct: 0,
      explain_es: "El efectivo reservado respalda una posible asignación mientras se cobra la prima.",
      explain_en: "Reserved cash collateralizes potential share assignment while earning premium."
    }
  ],
  advanced: [
    {
      id: "qa-1",
      q_es: "¿Qué dos spreads verticales componen un Iron Condor estándar?",
      q_en: "Which two vertical spreads form a standard Iron Condor?",
      options_es: [
        "Bull Put Spread (crédito) + Bear Call Spread (crédito)",
        "Bull Call Spread + Long Straddle",
        "Dos Covered Calls",
        "Dos Long Puts"
      ],
      options_en: [
        "Credit Bull Put Spread + Credit Bear Call Spread",
        "Bull Call Spread + Long Straddle",
        "Two Covered Calls",
        "Two Long Puts"
      ],
      correct: 0,
      explain_es: "El Iron Condor vende un Put Spread debajo y un Call Spread encima del precio actual.",
      explain_en: "An Iron Condor sells an OTM Put Spread below spot and an OTM Call Spread above spot."
    },
    {
      id: "qa-2",
      q_es: "Iron Condor con alas de $5 y crédito neto de $1.50. ¿Cuál es la pérdida máxima por contrato?",
      q_en: "Iron Condor with $5-wide wings and a $1.50 net credit. What is max loss per contract?",
      options_es: ["$150", "$350", "$500", "$650"],
      options_en: ["$150", "$350", "$500", "$650"],
      correct: 1,
      explain_es: "Pérdida máxima = ($5.00 - $1.50) × 100 = $350.",
      explain_en: "Max loss = ($5.00 - $1.50) × 100 = $350."
    },
    {
      id: "qa-3",
      q_es: "En un Long Calendar Spread (mismo strike, vendes vencimiento cercano y compras lejano), ¿qué suele beneficiar la posición?",
      q_en: "In a Long Calendar Spread (same strike, short near-term and long far-term), what typically helps the position?",
      options_es: [
        "Que el precio se mantenga cerca del strike mientras cae el valor temporal del contrato cercano",
        "Un desplome masivo inmediato del 50%",
        "Que la volatilidad implícita caiga a cero en el vencimiento lejano",
        "Ninguna de las anteriores"
      ],
      options_en: [
        "Underlying staying near the strike while the front-month option decays faster",
        "An immediate 50% crash",
        "Implied volatility collapsing to zero on the back month",
        "None of the above"
      ],
      correct: 0,
      explain_es: "El contrato cercano pierde Theta más rápido cerca del strike mientras el lejano conserva valor.",
      explain_en: "Near-term Theta decays faster near the strike while the back-month retains extrinsic value."
    },
    {
      id: "qa-4",
      q_es: "¿Qué diferencia fundamental muestra Strategy Lab entre la curva al vencimiento y la curva pre-vencimiento?",
      q_en: "What key distinction does Strategy Lab show between the expiration curve and pre-expiration curve?",
      options_es: [
        "La curva pre-vencimiento incorpora valor temporal e IV estimados antes de expirar",
        "Son siempre idénticas en todo momento",
        "La curva pre-vencimiento ignora el strike",
        "La curva al vencimiento usa precios reales de bolsa en vivo"
      ],
      options_en: [
        "The pre-expiration curve includes estimated extrinsic value and IV prior to expiry",
        "They are always identical",
        "The pre-expiration curve ignores strike prices",
        "The expiration curve uses live real-money broker feeds"
      ],
      correct: 0,
      explain_es: "Antes del vencimiento persiste valor temporal y sensibilidad a IV, suavizando la curva.",
      explain_en: "Before expiration, extrinsic time value and IV sensitivity remain, creating a smooth curve."
    },
    {
      id: "qa-5",
      q_es: "¿Por qué los gestores avanzados monitorean el Delta neto de toda la cartera?",
      q_en: "Why do advanced traders monitor aggregate portfolio net Delta?",
      options_es: [
        "Para medir y controlar la exposición direccional total acumulada",
        "Para eliminar las fechas de vencimiento",
        "Para garantizar beneficios sin riesgo",
        "Para ocultar la volatilidad"
      ],
      options_en: [
        "To measure and control total directional exposure across all positions",
        "To eliminate expiration dates",
        "To guarantee risk-free returns",
        "To hide volatility"
      ],
      correct: 0,
      explain_es: "El Delta agregado resume si la cartera global está sesgada al alza, a la baja o neutral.",
      explain_en: "Aggregate Delta summarizes whether the overall portfolio is net bullish, bearish, or neutral."
    }
  ]
};
