# Gates: Repack Pilot 1.0.0 on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/**, data/**, tools/**, tests/**, vici/**, history/**, README.md, DESIGN.md, DEMO_SCRIPT.md, DATA_SOURCES.md, .github/**

Scope: Repack Pilot rebuilt as a Vici 2.0 exhibit on ViciDesign bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235, the same night and figures, nothing moving on by itself, its own tests on 2.0 and green, merged and live as 1.0.0.

Run from the repository root with ViciDesign cloned beside it at the pinned commit (../ViciDesign) and Playwright on NODE_PATH.

- [x] G1: vici/ is ViciDesign's dist/ and assets/ at the pinned commit, byte for byte, and CI checks out the same commit
  CHECK: node tests/files.mjs --require-vici
  EXPECT: FILES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=cd9fe864e9f9798666d9b51ad1ea4ded5955199322c51fa3d045120b31866932; exit=0; EXPECT=matched; output-sha256=d0e021086d6f95839bd528107a962d5a6dcd5d91be77e5220876c39992c01c58; output-bytes=875; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G2: Vici's check-page.mjs passes on every HTML file (no 1.x name, guide, byline, writing, exhibits, counts, short forms, panels, no auto-advance, storage, policy)
  CHECK: node ../ViciDesign/integrations/claude/skills/vici/scripts/check-page.mjs index.html
  EXPECT: PAGE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=cbb4cfb886b43b725e56940cd302d0b311a9c83dcc82a05ce768cb9f82a528ac; exit=0; EXPECT=matched; output-sha256=24f679203125be4bb8fa9b03a03267cb2bb619084889ebe7cd25e8989910a278; output-bytes=297; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G3: the guide's browser test passes on the served page
  CHECK: node tests/guide-render.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=4c7c8f8602e7ed23ff0fdd92674aec65be12e8465204cf198fd8619015bb2a3f; exit=0; EXPECT=matched; output-sha256=d5600e2c3abec98380b712a4ba0627c21ab21411618e01b80e885f5a6bd702b5; output-bytes=147; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G4: the night and every figure are unchanged: the fingerprint equals 0.5.0's main run and every figure in the page equals the engine's
  CHECK: node tests/figures.mjs
  EXPECT: FIGURES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=584c577f1395fb2b19a4a00bf9b08fe3e066888ec57d6fba1da09747ec09c028; exit=0; EXPECT=matched; output-sha256=c8987f262b80fe6861e754b266e11d303631b5c74d29190687881cf36a6792a2; output-bytes=2831; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G5: nothing moves on by itself: on every step, 30 seconds without input leave the step, the address and the bar unchanged, with no countdown
  CHECK: node tests/showcase.mjs idle
  EXPECT: SHOWCASE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=a14d9f1292597faf80614e79fd756b4f976e5229043bc283fd3a8131e287bc19; exit=0; EXPECT=matched; output-sha256=1643565c1795e5ae53aea87778457f011b95cc09d780cb0bbac2504a1c9fdb18; output-bytes=550; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G6: the exhibit layout: at 1280 x 720 the first view shows the band with SIMULATION and the stepper, the claim with its mark, the key figures top right, the first exhibit and the decision bar; every step fits at 1920 x 1080, 1366 x 768 and 1280 x 720 in both themes and reflows at 375 px
  CHECK: node tests/showcase.mjs layout
  EXPECT: SHOWCASE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=3b03e01e03f7ca7f0ef7ec7b984deaf0648a4909ff0e3372a50158dbfe5330eb; exit=0; EXPECT=matched; output-sha256=0777019dea9755fb380e5ed144fe7451099339973841f1099f03d57e79b17376; output-bytes=1372; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G7: the decision: Your turn bar with Confirm entry as the one primary action, the answer logged, a key figure moved through Vici.figure, Undo within reach, Next can't pass the open decision
  CHECK: node tests/showcase.mjs decide
  EXPECT: SHOWCASE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=2448fd1dee9542e994ef6016597cd9c52787baea0315a4142b379f436064b7f1; exit=0; EXPECT=matched; output-sha256=053de46028bfa3bcc787bafb9fa25dc07c029205c7760c186efb7ca40c8e2671; output-bytes=2053; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G8: nothing is kept: a full run in a fresh browser leaves only vc-theme and vc-guide keys (storedKeyProblems), and no record id shows on any step (recordIdProblems)
  CHECK: node tests/showcase.mjs storage
  EXPECT: SHOWCASE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=6a26ff9fe8a6467b2480a2a8ca7c6f061f67d9c1d7996e8f9f426a54d4a9cd09; exit=0; EXPECT=matched; output-sha256=70769cfa53cedcf0b2d736f3c21bcf94d67305f3aa32e7cca2dadadfe1b2a2af; output-bytes=328; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G9: the page icon is the card's icon, layers, in the favicon, the band and the loading screen
  CHECK: node tests/vici.mjs --require-vici
  EXPECT: VICI STANDARDS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=8788cdfc4e3471fc781805557bf0eedbf7259f31c90ff19892b8d674cbd418d0; exit=0; EXPECT=matched; output-sha256=78d3fbed382ecb1ad8b175f50ec53a175fa126471cd957d6b15207de79c1f2ab; output-bytes=1526; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G10: every suite of the prototype passes on Vici 2.0, none skipped or deleted
  CHECK: node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES PASSED
  EVIDENCE: automatic-evidence=v1; definition-sha256=108add473e25279e5515e70c8c4129d69c721be438b29bd1199658eb2e82b42e; exit=0; EXPECT=matched; output-sha256=539e7b83950c8b873448c3992ea224a2626b8658898b70e3cba70c5d0d18aeed; output-bytes=18050; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [x] G11: README, DESIGN.md and DEMO_SCRIPT.md describe 1.0.0 as the page now works (no Play, no countdown) and keep the writing rules
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=da61df6a3d67e16fa71295ffae1ac3b8863afa03071572dbbbe9f55afd91b9b1; exit=0; EXPECT=matched; output-sha256=8413500972d32319e4b1d3d42cd4a7e0b181791610406e2314a59a904e4f54df; output-bytes=724; shell=/bin/sh; cwd=/home/user/physicalAI-repacking; path=25f05e62981b/16 entries

- [ ] G12: screenshots at 1920 x 1080, 1280 x 720 and 375 px, light and dark, are on the pull request
  EVIDENCE: pending

- [ ] G13: the review skills from the project instructions ran and their findings are fixed; the partner review verdict is ready with nothing on its fix list
  EVIDENCE: pending

- [ ] G14: the pull request's CI is green and it is merged by hand into main
  EVIDENCE: pending

- [ ] G15: GitHub Pages serves 1.0.0 at https://victorpflueger.github.io/physicalAI-repacking/
  CHECK: node tests/live.mjs 1.0.0
  EXPECT: LIVE OK
  EVIDENCE: pending
