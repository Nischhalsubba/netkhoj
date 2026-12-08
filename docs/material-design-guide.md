# NetKhoj consumer design system

Foundation: Google Material Design 3, https://m3.material.io/ and https://developer.android.com/codelabs/m3-design-theming . This is an adapted style guide, not Material Web package integration or an assertion of official M3 certification. No external runtime dependencies. Keep the existing NetKhoj blue identity and data model.

- Semantic tokens in design.css: primary/on-primary, primary container/on-container, neutral surface/container, on-surface/variant, outline/variant. Shape scale 8/12/16/full; spacing 4/8/12/16/24/32; modest elevation.
- Provider-first view: two columns from 1100px, one below; white outlined/elevated cards on tinted surface, explicit cheapest/chosen status, 48/40px logo, large monthly cost, three compact facts, filled compare and outlined disclosure in a shared action row (wrapping when needed), smaller monthly unit. No fabricated recommendation or verified price claims.
- All-packages mode retains compact list and existing sorting/pagination. Price basis, archive warnings, area evidence, unknown fees, NA and selected status are retained. Expanded rows show existing offer details and separate choose/display action; switching does not erase selection.
- Mobile: condensed heading, compact filters, reachable first card, minimum 44px interactive controls; preserve keyboard focus, native labels and reduced-motion behavior.
- Test browser widths 320/390/768/1280, selected and expanded states, existing flows and screenshot stability. Manual assistive tech and independent visual QA remain separate.
