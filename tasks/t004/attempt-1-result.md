# t004 attempt 1: check passed

```
Check of t004
  GPU: ANGLE (AMD, AMD Radeon 890M Graphics (radeonsi gfx1150 LLVM 20.1.2), OpenGL ES 3.2)
  Startup (page load to ready): 0.6 s; limit 15 s
  Frame time, default view at 1920x1200: 2 ms (one run: at most half the limit); limit 16.7 ms
  View "t001-contract" (regression): scratch/checks/t004/verify-1/shots/t001-contract.png  mean rgb(115,80,55), std. dev. 33.1
    with the checks drawn on it: scratch/checks/t004/verify-1/shots/t001-contract-annotated.png
  View "t001-determinism" (regression): scratch/checks/t004/verify-1/shots/t001-determinism.png  mean rgb(115,80,55), std. dev. 33.1
  View "t002-room" (regression): scratch/checks/t004/verify-1/shots/t002-room.png  mean rgb(115,80,55), std. dev. 33.1
    with the checks drawn on it: scratch/checks/t004/verify-1/shots/t002-room-annotated.png
  View "t002-tvglow" (regression): scratch/checks/t004/verify-1/shots/t002-tvglow.png  mean rgb(114,77,52), std. dev. 32.9
  View "t003-furniture-wide" (regression): scratch/checks/t004/verify-1/shots/t003-furniture-wide.png  mean rgb(115,80,55), std. dev. 33.1
    with the checks drawn on it: scratch/checks/t004/verify-1/shots/t003-furniture-wide-annotated.png
  View "t003-sofa-close" (regression): scratch/checks/t004/verify-1/shots/t003-sofa-close.png  mean rgb(120,83,54), std. dev. 27.4
    with the checks drawn on it: scratch/checks/t004/verify-1/shots/t003-sofa-close-annotated.png
  View "poe-standing": scratch/checks/t004/verify-1/shots/poe-standing.png  mean rgb(115,80,55), std. dev. 33.1
    with the checks drawn on it: scratch/checks/t004/verify-1/shots/poe-standing-annotated.png
  View "poe-body-close": scratch/checks/t004/verify-1/shots/poe-body-close.png  mean rgb(116,69,43), std. dev. 32.6
    with the checks drawn on it: scratch/checks/t004/verify-1/shots/poe-body-close-annotated.png
  View "t001-determinism~retired" (retired by this task: run for the reviewer, not counted): scratch/checks/t004/verify-1/shots/t001-determinism~retired.png  mean rgb(115,80,55), std. dev. 33.1
      probe "the scene advanced over 3 s of sim time": false (want truthy) FAILS
  Retired regression measure (run for the reviewer, not counted): t001-determinism "the scene advanced over 3 s of sim time", retired by t004
  RETIRED, NOT COUNTED: [t001-determinism~retired] probe "the scene advanced over 3 s of sim time": got false, expected truthy
  Check time: 16 s (9 views and the default view; 7 page loads, 5 views sharing one with another; up to 3 at a time)
  Details: scratch/checks/t004/verify-1/result.json
RESULT: PASS
```
