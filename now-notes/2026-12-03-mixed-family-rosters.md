Status: A role can now rotate through Claude and cheaper model families: `FleetProvider` calls Control Center's fleet model route (no model key here), `RoleRouterProvider` sends `fleet/<model>` roster entries there and the rest to Claude, and `DollarBudgetProvider` is one hard dollar stop shared by every provider in a run. The bench takes `--max-usd` and `--label` and keeps its naive and strong controls on one Claude model.
Next: Run the mixed-family replay (consensus map, then generation) under one $10 stop and file each result under docs/benchmarks/.
North Star check (2026-12-03): holds.
