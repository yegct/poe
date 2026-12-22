# Replan after t008

- Owner note (feedback/001): the dog model looks low-quality and must be
  substantially improved — significantly more like a pit bull, in body and
  face, matching DESIGN.md (broad head, deep chest, tapering thin tail,
  fawn/red-tan coat with white blaze/bib and white paws; the face
  close-up is the showpiece).
- Added **t016** (pit bull body model overhaul) and **t017** (face
  showpiece overhaul) at the top of the worklist so the model is fixed
  first and later tasks build on it; t017 depends on t016.
- Dependencies: t009 now also depends on t016 (the napping dog is the
  rebuilt body); t012 now also depends on t017 (philosopher mode's face
  close-up, jaw shapes and glasses sit on the new face). t010 and t014
  reach t016 transitively.
- Heads-up for t016/t017 plan sessions: the model rebuild invalidates
  close-up dog views of the old model (e.g. the accepted face close-up);
  retire or re-aim the measures they invalidate per the retire.json rules.
- No other changes: LESSONS.md holds only platform facts (1931 chars,
  nothing to prune), approach.md unchanged, no questions outstanding.