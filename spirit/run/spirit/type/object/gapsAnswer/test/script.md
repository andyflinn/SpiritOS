# spirit/type/object/gapsAnswer/test/script.js

The test of `spirit/type/object/gapsAnswer/script.js`, and of no other module.

gapsAnswer is the shape of the model's answer the gaps job's complain asks for: {gaps: [{sentence, severity, confidence, quote}]}, sentence a paragraph, severity and confidence probabilities from 0 to 1, quote optional text. The agent checks only that the reply is JSON (Andy, goal/G49.75, 2026-12-25: *"THE FUCKING AGENNT ONLY CHECK THAT THE FUCKING REPLY IS JSON, THERE'S NO FUCKING NEED FOR THE FUCKING AGENT TO KNOW GAPS SPECIFIC MOTHERFUCKING FORMAT"*); complain's request names this type, so the node refuses any other shape before complain sees it.

The checks: it loads; gaps with all members pass, so do no gaps, a gap with no quote and its default; a severity or confidence outside 0 to 1 or missing is refused; no sentence, an empty one, or an unnamed member is refused; no gaps list, or one that is no list, is refused.
