window.BENCHMARK_DATA = {
  "lastUpdate": 1798693497583,
  "repoUrl": "https://github.com/fpbrault/cosmo-pd",
  "entries": {
    "cosmo-synth-engine": [
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c9b1a059216ab3f6c3f9d4e932c8c9b3ed94168e",
          "message": "fix: clear voices and stored effect audio on AUv3 preset changes (#514)\n\n* fix(auv3): cut active voices when restoring host document state\n\n* fix(auv3): discard stored effect audio across preset changes",
          "timestamp": "2026-12-24T02:38:01Z",
          "tree_id": "16329de38ca046b5922d01f3c03569f184569731",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/c9b1a059216ab3f6c3f9d4e932c8c9b3ed94168e"
        },
        "date": 1798080494354,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2335056,
            "range": "± 62309",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3319009,
            "range": "± 27686",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3992831,
            "range": "± 21362",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1983446,
            "range": "± 16033",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2006070,
            "range": "± 18420",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2026231,
            "range": "± 15816",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6358091,
            "range": "± 46469",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8091677,
            "range": "± 17211",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9299154,
            "range": "± 29338",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7758185,
            "range": "± 22192",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9944481,
            "range": "± 39306",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10985543,
            "range": "± 39603",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5048502,
            "range": "± 15074",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6401255,
            "range": "± 135891",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7350593,
            "range": "± 23750",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2787249,
            "range": "± 18551",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3678325,
            "range": "± 17978",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4278892,
            "range": "± 19242",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7625553,
            "range": "± 40140",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8471855,
            "range": "± 23879",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8823672,
            "range": "± 16654",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4437893,
            "range": "± 25563",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6197144,
            "range": "± 81320",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7249149,
            "range": "± 110515",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2389189,
            "range": "± 13576",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3688377,
            "range": "± 17083",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4660099,
            "range": "± 55151",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2632277,
            "range": "± 17363",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4212589,
            "range": "± 23018",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5302711,
            "range": "± 25118",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5408963,
            "range": "± 44220",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7180115,
            "range": "± 95458",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8279740,
            "range": "± 26247",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "371455402+cosmo-releases[bot]@users.noreply.github.com",
            "name": "cosmo-releases[bot]",
            "username": "cosmo-releases[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "241e8401ddfb2d08a63e86e4f80529a48ff96378",
          "message": "chore(release): v0.14.1 (#515)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-24T16:02:15Z",
          "tree_id": "e26b8f9d103cc9a2d7c9e1b2d3288853cc18976c",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/241e8401ddfb2d08a63e86e4f80529a48ff96378"
        },
        "date": 1798128703604,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2348512,
            "range": "± 121551",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3220830,
            "range": "± 99405",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3862059,
            "range": "± 61821",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2005749,
            "range": "± 23924",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2012644,
            "range": "± 34742",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2024849,
            "range": "± 23939",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6000512,
            "range": "± 54184",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7703124,
            "range": "± 210430",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8705064,
            "range": "± 220568",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6989427,
            "range": "± 152258",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9194546,
            "range": "± 495368",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10146993,
            "range": "± 486856",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4585329,
            "range": "± 62017",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5850785,
            "range": "± 128806",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6601417,
            "range": "± 67348",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2119865,
            "range": "± 59693",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 2925069,
            "range": "± 107532",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3512148,
            "range": "± 104988",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6573822,
            "range": "± 128606",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7626115,
            "range": "± 165925",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 7892844,
            "range": "± 253960",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3724882,
            "range": "± 89788",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5197217,
            "range": "± 388794",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6088150,
            "range": "± 170031",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 1999854,
            "range": "± 114670",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3289878,
            "range": "± 67188",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4121096,
            "range": "± 103253",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2134283,
            "range": "± 82917",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3600789,
            "range": "± 100485",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4585370,
            "range": "± 193350",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4487572,
            "range": "± 130805",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6312693,
            "range": "± 153296",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7458756,
            "range": "± 188194",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5cb0288cea19e0539dd28db094d8db5daec74b5d",
          "message": "test(audio): enforce real-time allocation checks (#444)",
          "timestamp": "2026-12-26T15:12:47Z",
          "tree_id": "4acbafce6f4dcb409d349b1c851a5c0203908536",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/5cb0288cea19e0539dd28db094d8db5daec74b5d"
        },
        "date": 1798298564725,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2305972,
            "range": "± 25103",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3291074,
            "range": "± 16625",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3973869,
            "range": "± 54331",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1933746,
            "range": "± 3854",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1956788,
            "range": "± 4383",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1976842,
            "range": "± 3691",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6320087,
            "range": "± 15048",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8058530,
            "range": "± 11172",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9256779,
            "range": "± 17178",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7630855,
            "range": "± 14639",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9823701,
            "range": "± 24392",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10882274,
            "range": "± 28012",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5070314,
            "range": "± 11322",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6420880,
            "range": "± 11126",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7284606,
            "range": "± 15129",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2764370,
            "range": "± 5038",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3679096,
            "range": "± 8390",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4285178,
            "range": "± 4764",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7397339,
            "range": "± 16555",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8456349,
            "range": "± 17101",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8814601,
            "range": "± 11564",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4412284,
            "range": "± 16006",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5908952,
            "range": "± 26158",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6965825,
            "range": "± 28191",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2411199,
            "range": "± 4223",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3747737,
            "range": "± 7104",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4719370,
            "range": "± 12898",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2596897,
            "range": "± 3391",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4220494,
            "range": "± 7389",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5313785,
            "range": "± 6674",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5309164,
            "range": "± 10032",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7157367,
            "range": "± 16485",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8301924,
            "range": "± 16156",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b81bb992dd98b82f7f924393fe7c9b49bf7718d1",
          "message": "fix(release): align Apple candidate versions and trace installer builds (#516)",
          "timestamp": "2026-12-26T15:21:28Z",
          "tree_id": "4e8671aa39dd282b1e5c86c8a0129e49482a72c6",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/b81bb992dd98b82f7f924393fe7c9b49bf7718d1"
        },
        "date": 1798299065092,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3139068,
            "range": "± 52368",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4247334,
            "range": "± 72725",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4916310,
            "range": "± 48298",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2700276,
            "range": "± 55756",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2731322,
            "range": "± 60984",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2713098,
            "range": "± 61100",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7808421,
            "range": "± 103467",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9788976,
            "range": "± 118560",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11061729,
            "range": "± 203963",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9428001,
            "range": "± 218909",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11948242,
            "range": "± 247583",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 13204645,
            "range": "± 271824",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6404757,
            "range": "± 122769",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7823840,
            "range": "± 57188",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8656173,
            "range": "± 117812",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3051271,
            "range": "± 55529",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4106506,
            "range": "± 42815",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4821742,
            "range": "± 73362",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 8732962,
            "range": "± 36609",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 10021407,
            "range": "± 37815",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 10433443,
            "range": "± 159843",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5255999,
            "range": "± 29040",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6933136,
            "range": "± 31466",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8091777,
            "range": "± 227385",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2721548,
            "range": "± 18833",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4201170,
            "range": "± 53572",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5186079,
            "range": "± 50115",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2908353,
            "range": "± 121232",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4734385,
            "range": "± 138306",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 6030176,
            "range": "± 47170",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6265776,
            "range": "± 87684",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8425038,
            "range": "± 113260",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9794168,
            "range": "± 137417",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "842ab3e7214c9d779276f11ed3c8cab672a94b69",
          "message": "feat(auv3): share the iOS SQLite preset library and migrate existing presets (#518)\n\n* feat(auv3): share the iOS SQLite library and migrate legacy presets\n\n* fix(auv3): keep editor replies flowing across track switches and wait for restored state\n\n* test(synth): hydrate the browser FX bridge before editing controls",
          "timestamp": "2026-12-26T15:20:23-05:00",
          "tree_id": "37bd6a4787f2e811dbc94db3be02500afa9075c2",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/842ab3e7214c9d779276f11ed3c8cab672a94b69"
        },
        "date": 1798316997292,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2149677,
            "range": "± 8675",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3065187,
            "range": "± 29763",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3692463,
            "range": "± 9221",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1794825,
            "range": "± 4087",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1812950,
            "range": "± 4061",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1835701,
            "range": "± 7067",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5876266,
            "range": "± 21159",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7487946,
            "range": "± 41187",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8603745,
            "range": "± 32443",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7092306,
            "range": "± 26143",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9131454,
            "range": "± 33161",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10121680,
            "range": "± 51576",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4725998,
            "range": "± 9923",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5967297,
            "range": "± 34661",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6761638,
            "range": "± 47043",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2566537,
            "range": "± 7398",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3409586,
            "range": "± 8002",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3975983,
            "range": "± 27997",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6861615,
            "range": "± 17786",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7851469,
            "range": "± 24354",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8195320,
            "range": "± 36412",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4086555,
            "range": "± 12828",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5472569,
            "range": "± 27921",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6455125,
            "range": "± 42423",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2254759,
            "range": "± 8653",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3494327,
            "range": "± 13771",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4396859,
            "range": "± 36550",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2413225,
            "range": "± 8577",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3888165,
            "range": "± 9280",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4899478,
            "range": "± 13500",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4929113,
            "range": "± 16055",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6640923,
            "range": "± 25404",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7707499,
            "range": "± 47683",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e9939452c8bef2a798c2afb4a0aee42108fca3cb",
          "message": "fix(auv3): sync modulation and effects to the host transport (#521)\n\n* fix(auv3): follow host tempo and transport across renders\n\n* fix(auv3): accept transport flags in Swift and Objective-C++ builds",
          "timestamp": "2026-12-26T16:17:30-05:00",
          "tree_id": "03788c52909ed0dec45d8fd49bce745af208ff7e",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/e9939452c8bef2a798c2afb4a0aee42108fca3cb"
        },
        "date": 1798320414705,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3827714,
            "range": "± 40214",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5362045,
            "range": "± 109460",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6407911,
            "range": "± 70994",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3282431,
            "range": "± 47746",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3236695,
            "range": "± 19493",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3260248,
            "range": "± 14461",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 10100150,
            "range": "± 40248",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12955745,
            "range": "± 53095",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14803918,
            "range": "± 54448",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 12134992,
            "range": "± 242214",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 15715301,
            "range": "± 50702",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 17311720,
            "range": "± 135930",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 8055801,
            "range": "± 46215",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9181903,
            "range": "± 41433",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10462514,
            "range": "± 55337",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4001802,
            "range": "± 15516",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5425700,
            "range": "± 52975",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6415210,
            "range": "± 36602",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 11673252,
            "range": "± 65168",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 13395802,
            "range": "± 48941",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13896701,
            "range": "± 69361",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6860922,
            "range": "± 62104",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9242632,
            "range": "± 45192",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10853812,
            "range": "± 348024",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3743612,
            "range": "± 48807",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5859440,
            "range": "± 36257",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7316195,
            "range": "± 40999",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3934276,
            "range": "± 14645",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6373462,
            "range": "± 28610",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8040845,
            "range": "± 51269",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8276446,
            "range": "± 81863",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11265379,
            "range": "± 160606",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 13087677,
            "range": "± 40892",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "268345c952c0bdf0309760c6808d052d3a988990",
          "message": "fix(auv3): apply learned MIDI controls at their sample offsets (#525)\n\nfix(auv3): learn MIDI controllers in the instrument and restore per document",
          "timestamp": "2026-12-27T21:19:17Z",
          "tree_id": "953937dcd7b7aed4835b85da79646a311b63ba09",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/268345c952c0bdf0309760c6808d052d3a988990"
        },
        "date": 1798406933535,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2283644,
            "range": "± 46743",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3111403,
            "range": "± 25547",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3698909,
            "range": "± 45910",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1891578,
            "range": "± 39445",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1902907,
            "range": "± 44316",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1939483,
            "range": "± 31912",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5816134,
            "range": "± 179008",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7369723,
            "range": "± 156101",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8252982,
            "range": "± 147647",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6777756,
            "range": "± 121977",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 8842657,
            "range": "± 288042",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 9708841,
            "range": "± 215585",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4402320,
            "range": "± 142142",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5774326,
            "range": "± 210827",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6603881,
            "range": "± 123177",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2112703,
            "range": "± 26243",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 2888018,
            "range": "± 48821",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3453091,
            "range": "± 60609",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6528123,
            "range": "± 237440",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7690138,
            "range": "± 112924",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 7858296,
            "range": "± 138567",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3703831,
            "range": "± 72135",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5101095,
            "range": "± 89693",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6116919,
            "range": "± 218860",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 1948136,
            "range": "± 44641",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3236389,
            "range": "± 36475",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4129504,
            "range": "± 49697",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2138632,
            "range": "± 25060",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3572184,
            "range": "± 45614",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4645464,
            "range": "± 69753",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4579754,
            "range": "± 51100",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6211518,
            "range": "± 198498",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7290485,
            "range": "± 100088",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4eac0394c10561be2aa6e43dc9af71476ee58baa",
          "message": "fix(plugin): apply learned MIDI controls without callback allocations (#530)\n\nfix(plugin): apply MIDI mappings without allocating on the audio thread",
          "timestamp": "2026-12-27T17:35:46-05:00",
          "tree_id": "aac0772c58649d7ecda22c7c8bdf3a59467f708d",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/4eac0394c10561be2aa6e43dc9af71476ee58baa"
        },
        "date": 1798411522562,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2272545,
            "range": "± 42980",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3167889,
            "range": "± 37630",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3714952,
            "range": "± 67042",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1912691,
            "range": "± 73317",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1972209,
            "range": "± 56480",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1994096,
            "range": "± 30726",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6029219,
            "range": "± 180398",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7482399,
            "range": "± 336176",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8681396,
            "range": "± 268821",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7108356,
            "range": "± 375672",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9176195,
            "range": "± 416595",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10210410,
            "range": "± 380094",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4651469,
            "range": "± 174698",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5925608,
            "range": "± 101093",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6731279,
            "range": "± 120385",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2164593,
            "range": "± 22280",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 2936617,
            "range": "± 46697",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3459087,
            "range": "± 80364",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6602496,
            "range": "± 79070",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7666946,
            "range": "± 274143",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8068521,
            "range": "± 136976",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3768562,
            "range": "± 105549",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5235813,
            "range": "± 169585",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6253445,
            "range": "± 255728",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 1995517,
            "range": "± 38624",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3299212,
            "range": "± 60304",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4162319,
            "range": "± 104161",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2183077,
            "range": "± 65001",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3657788,
            "range": "± 347315",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4676345,
            "range": "± 67758",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4466478,
            "range": "± 83940",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6316853,
            "range": "± 132198",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7430586,
            "range": "± 78609",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "320b0a6c5acea2bee9a51d8a63cb8cd6a2406c0d",
          "message": "test(plugin): catch stale project saves while a restore is pending (#539)\n\ntest(plugin): protect queued restores from pending snapshot workers",
          "timestamp": "2026-12-27T20:47:25-05:00",
          "tree_id": "86fd7cde7b79af5559795f38fff0cdc1f7bb65a4",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/320b0a6c5acea2bee9a51d8a63cb8cd6a2406c0d"
        },
        "date": 1798423044841,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2434338,
            "range": "± 35625",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3760513,
            "range": "± 11702",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4683714,
            "range": "± 37402",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1963993,
            "range": "± 7719",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1993032,
            "range": "± 36897",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2016424,
            "range": "± 5354",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7862160,
            "range": "± 33228",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 10292050,
            "range": "± 99004",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11948907,
            "range": "± 124209",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9639066,
            "range": "± 43520",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12815168,
            "range": "± 44539",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 14354683,
            "range": "± 91180",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6213210,
            "range": "± 60130",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 8101571,
            "range": "± 33355",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 9249945,
            "range": "± 29950",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3591965,
            "range": "± 9269",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4858020,
            "range": "± 33190",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5728417,
            "range": "± 19729",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 10014332,
            "range": "± 61643",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11549211,
            "range": "± 92770",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 12094257,
            "range": "± 120634",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5919636,
            "range": "± 54052",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7987190,
            "range": "± 37777",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9436061,
            "range": "± 56299",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3280985,
            "range": "± 11993",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5079973,
            "range": "± 43325",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6348785,
            "range": "± 35705",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3415159,
            "range": "± 15771",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5613965,
            "range": "± 26598",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 7113928,
            "range": "± 31267",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7067189,
            "range": "± 28277",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9667546,
            "range": "± 33791",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 11264766,
            "range": "± 48309",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a88180e441a0ff96743b21c4be247570b4c4ab2a",
          "message": "docs: explain user impact and test coverage in Cosmo PRs (#546)\n\ndocs: guide reviewers through Cosmo changes and test evidence",
          "timestamp": "2026-12-27T20:48:21-05:00",
          "tree_id": "e492e9a93931e2d4a176f2e349eb5253aec5b70f",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/a88180e441a0ff96743b21c4be247570b4c4ab2a"
        },
        "date": 1798423252787,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 1808553,
            "range": "± 39770",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 2793719,
            "range": "± 33079",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3458552,
            "range": "± 125991",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1435302,
            "range": "± 3282",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1456935,
            "range": "± 2813",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1477484,
            "range": "± 3722",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5718983,
            "range": "± 14486",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7479561,
            "range": "± 26433",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8698746,
            "range": "± 145525",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7041020,
            "range": "± 73588",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9268414,
            "range": "± 21230",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10383133,
            "range": "± 27722",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4558478,
            "range": "± 16032",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5903102,
            "range": "± 12889",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6758495,
            "range": "± 69371",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2591396,
            "range": "± 47230",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3504792,
            "range": "± 32405",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4113416,
            "range": "± 7769",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7319516,
            "range": "± 27748",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8414994,
            "range": "± 24431",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8793844,
            "range": "± 27504",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4342587,
            "range": "± 20170",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5829073,
            "range": "± 29866",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6904400,
            "range": "± 31520",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2307136,
            "range": "± 6842",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3631239,
            "range": "± 8970",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4582654,
            "range": "± 26909",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2522253,
            "range": "± 5559",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4120370,
            "range": "± 15138",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5232090,
            "range": "± 21109",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5210114,
            "range": "± 17480",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7050942,
            "range": "± 16265",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8230178,
            "range": "± 27656",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "725b192782eff4eb910180dcf5884ccd160e3529",
          "message": "build(macos): ship desktop AUv3 in the Gumroad installer (#545)\n\nbuild(macos): include the Truce desktop AUv3 in the Gumroad installer",
          "timestamp": "2026-12-27T21:21:42-05:00",
          "tree_id": "264cba64ea619661f0873b3f55625b5e7607a0ff",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/725b192782eff4eb910180dcf5884ccd160e3529"
        },
        "date": 1798425084047,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2101870,
            "range": "± 56737",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3160403,
            "range": "± 23287",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3880794,
            "range": "± 19605",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1661004,
            "range": "± 15662",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1665587,
            "range": "± 27560",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1674692,
            "range": "± 21055",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6719204,
            "range": "± 251018",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8624417,
            "range": "± 49840",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9957346,
            "range": "± 159851",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8375262,
            "range": "± 72327",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11052287,
            "range": "± 136861",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12151084,
            "range": "± 69334",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5315845,
            "range": "± 94050",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6707523,
            "range": "± 72452",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7570943,
            "range": "± 43897",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2890757,
            "range": "± 23899",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3907649,
            "range": "± 33110",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4583828,
            "range": "± 48076",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 8801437,
            "range": "± 65796",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 10072580,
            "range": "± 282216",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 10490333,
            "range": "± 51098",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5241532,
            "range": "± 52016",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6877725,
            "range": "± 57251",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8002463,
            "range": "± 82220",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2716099,
            "range": "± 36971",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4123704,
            "range": "± 39072",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5071616,
            "range": "± 41655",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2858912,
            "range": "± 30909",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4554795,
            "range": "± 44201",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5831463,
            "range": "± 29186",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6214405,
            "range": "± 59290",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8336359,
            "range": "± 57662",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9696960,
            "range": "± 131486",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "371455402+cosmo-releases[bot]@users.noreply.github.com",
            "name": "cosmo-releases[bot]",
            "username": "cosmo-releases[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3f06897973838a431bf4d743c61b7b7797887497",
          "message": "chore(release): v0.15.0 (#552)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-28T02:56:25Z",
          "tree_id": "b9026c372d14ed1c63b2f0f0785e33302147b12e",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/3f06897973838a431bf4d743c61b7b7797887497"
        },
        "date": 1798427147842,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2088939,
            "range": "± 19770",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3179058,
            "range": "± 22739",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3902276,
            "range": "± 22757",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1681853,
            "range": "± 21564",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1686821,
            "range": "± 17960",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1693302,
            "range": "± 20562",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6711474,
            "range": "± 170863",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8640947,
            "range": "± 46662",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9926951,
            "range": "± 57282",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8344697,
            "range": "± 63909",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 10903643,
            "range": "± 57359",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12073284,
            "range": "± 43977",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5212831,
            "range": "± 26334",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6588802,
            "range": "± 25966",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7476433,
            "range": "± 27239",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2880052,
            "range": "± 40176",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3919003,
            "range": "± 62302",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4628401,
            "range": "± 38520",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 8541711,
            "range": "± 22787",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 9815209,
            "range": "± 31456",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 10277605,
            "range": "± 37471",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5093425,
            "range": "± 23451",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6772779,
            "range": "± 78925",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7943426,
            "range": "± 21250",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2599793,
            "range": "± 14224",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4054495,
            "range": "± 14044",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5045175,
            "range": "± 25340",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2839187,
            "range": "± 26142",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4563982,
            "range": "± 25047",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5854786,
            "range": "± 33863",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6064632,
            "range": "± 193844",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8215958,
            "range": "± 46765",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9628019,
            "range": "± 37341",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b4985a70b5a1f2e25298b284c31556863b277c49",
          "message": "ci: build the editor once and validate the Windows installer (#555)",
          "timestamp": "2026-12-27T22:23:10-05:00",
          "tree_id": "821bd7a18bca32a56b124664d94c5871545a5542",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/b4985a70b5a1f2e25298b284c31556863b277c49"
        },
        "date": 1798428771883,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2061164,
            "range": "± 17888",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3168902,
            "range": "± 173747",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3891901,
            "range": "± 20109",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1655551,
            "range": "± 6233",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1659152,
            "range": "± 9346",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1667395,
            "range": "± 15328",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7001486,
            "range": "± 172487",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8607730,
            "range": "± 289858",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9897396,
            "range": "± 434911",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8331926,
            "range": "± 30473",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 10831033,
            "range": "± 41014",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12049457,
            "range": "± 139814",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5676212,
            "range": "± 238726",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7438136,
            "range": "± 294404",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8546712,
            "range": "± 532859",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2833780,
            "range": "± 9694",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3921382,
            "range": "± 23426",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4596839,
            "range": "± 33633",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 8647565,
            "range": "± 31238",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 9907677,
            "range": "± 331186",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 10339614,
            "range": "± 85519",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5128546,
            "range": "± 68552",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7611153,
            "range": "± 25511",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8950377,
            "range": "± 439590",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2628538,
            "range": "± 6496",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4880919,
            "range": "± 326551",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5043181,
            "range": "± 17525",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2787963,
            "range": "± 15491",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4543871,
            "range": "± 33019",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5827821,
            "range": "± 23740",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6073080,
            "range": "± 22168",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8229444,
            "range": "± 438851",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 10655578,
            "range": "± 265983",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f9b5aed605f8bf85467095f0ae650bd16ceb483f",
          "message": "chore(rust): clear Cargo manifest and Linux editor warnings (#553)\n\n* chore(rust): clear Cargo lint inheritance and dependency warnings\n\n* chore(plugin): compile Linux webview helpers only with the editor\n\n* chore(rust): inherit repository metadata and scope webview methods to their callers\n\n* chore(rust): keep generated engine package metadata unchanged",
          "timestamp": "2026-12-28T03:33:39Z",
          "tree_id": "70462eed5a0a0d547bf90204b2f8f57aee98f365",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/f9b5aed605f8bf85467095f0ae650bd16ceb483f"
        },
        "date": 1798429391254,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 1797363,
            "range": "± 14704",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 2779815,
            "range": "± 59214",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3453115,
            "range": "± 6815",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1446900,
            "range": "± 5211",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1469941,
            "range": "± 4583",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1492085,
            "range": "± 4349",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5789008,
            "range": "± 47707",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7536214,
            "range": "± 47697",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8745751,
            "range": "± 43507",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7096624,
            "range": "± 37525",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9314310,
            "range": "± 31772",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10400259,
            "range": "± 35255",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4635869,
            "range": "± 50088",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5964284,
            "range": "± 51567",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6826819,
            "range": "± 54939",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2575790,
            "range": "± 3056",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3487817,
            "range": "± 3785",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4097270,
            "range": "± 7428",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7367939,
            "range": "± 43272",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8430794,
            "range": "± 50811",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8794280,
            "range": "± 45491",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4400224,
            "range": "± 42803",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5885168,
            "range": "± 38112",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6949936,
            "range": "± 35343",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2307326,
            "range": "± 10430",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3618729,
            "range": "± 11580",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4555592,
            "range": "± 21136",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2503058,
            "range": "± 4543",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4083693,
            "range": "± 6873",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5181340,
            "range": "± 13456",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5269035,
            "range": "± 52192",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7116367,
            "range": "± 49768",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8282742,
            "range": "± 51256",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "29139614+renovate[bot]@users.noreply.github.com",
            "name": "renovate[bot]",
            "username": "renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "79eec3e5f8a0630f7d16e7dc27d7324e91e86823",
          "message": "chore(deps): update dependency @biomejs/biome to v2.6.12 (#558)\n\nCo-authored-by: renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-28T07:22:53Z",
          "tree_id": "c036fbfc06eb03238bed3ad95b31097c9f6c980a",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/79eec3e5f8a0630f7d16e7dc27d7324e91e86823"
        },
        "date": 1798443129749,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2463784,
            "range": "± 38404",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3744037,
            "range": "± 54092",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4623198,
            "range": "± 47995",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1937577,
            "range": "± 12830",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1964668,
            "range": "± 20380",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1999640,
            "range": "± 11409",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7694885,
            "range": "± 34932",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 10170275,
            "range": "± 76562",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11760819,
            "range": "± 228203",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9227574,
            "range": "± 30743",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12320010,
            "range": "± 157456",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 13969279,
            "range": "± 86661",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6045135,
            "range": "± 32608",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7875209,
            "range": "± 57953",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 9123128,
            "range": "± 61913",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3519392,
            "range": "± 20340",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4899798,
            "range": "± 61226",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5601745,
            "range": "± 159831",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9786013,
            "range": "± 58770",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11317976,
            "range": "± 76419",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11788289,
            "range": "± 72249",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5822619,
            "range": "± 44016",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7837262,
            "range": "± 51471",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9044472,
            "range": "± 42896",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3109715,
            "range": "± 42120",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4969262,
            "range": "± 33904",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6202689,
            "range": "± 38709",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3328325,
            "range": "± 16564",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5495247,
            "range": "± 53944",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 6971712,
            "range": "± 53116",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6973726,
            "range": "± 39373",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9523520,
            "range": "± 103455",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 11097549,
            "range": "± 51129",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7c544a17040967d65381dffa039489d00269999b",
          "message": "ci: group related checks and cache engine and iOS dependencies (#559)\n\n* ci: group related checks and cache engine and iOS dependencies\n\n* ci(ios): filter Swift debug settings before SDK lookup and cache Xcode SDK modules",
          "timestamp": "2026-12-28T09:46:33-05:00",
          "tree_id": "9dfef12fcb4b95463312276188d45deab04d7375",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/7c544a17040967d65381dffa039489d00269999b"
        },
        "date": 1798469745373,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2378703,
            "range": "± 53432",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3552649,
            "range": "± 136451",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4388488,
            "range": "± 53748",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1824990,
            "range": "± 41519",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1871298,
            "range": "± 46715",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1931864,
            "range": "± 75770",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7658674,
            "range": "± 275823",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9940437,
            "range": "± 86804",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11638408,
            "range": "± 142313",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9474116,
            "range": "± 96079",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12444871,
            "range": "± 170637",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 13893219,
            "range": "± 164347",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6119915,
            "range": "± 73483",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7960500,
            "range": "± 54628",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 9118194,
            "range": "± 79922",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3528136,
            "range": "± 48937",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4809816,
            "range": "± 67642",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5632439,
            "range": "± 60426",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9878517,
            "range": "± 59382",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11311125,
            "range": "± 295848",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11781317,
            "range": "± 134700",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5829206,
            "range": "± 71233",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7808177,
            "range": "± 81215",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9260755,
            "range": "± 113624",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3161240,
            "range": "± 41670",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4950164,
            "range": "± 60882",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6180962,
            "range": "± 62723",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3355099,
            "range": "± 51958",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5448644,
            "range": "± 111867",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 6940394,
            "range": "± 78426",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6963756,
            "range": "± 77307",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9504886,
            "range": "± 142415",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 11048392,
            "range": "± 96009",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1e4a2deea75ad75b5aa8088d8800a57c18a7c04b",
          "message": "fix(ci): isolate Criterion output from rust-cache in benchmark pages workflow (#588)",
          "timestamp": "2026-12-29T19:56:05Z",
          "tree_id": "d00fbd04c235c4a51aa4a713ba6b631025fb2710",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/1e4a2deea75ad75b5aa8088d8800a57c18a7c04b"
        },
        "date": 1798574714699,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2105199,
            "range": "± 120615",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3070037,
            "range": "± 156455",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3709917,
            "range": "± 178806",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1755276,
            "range": "± 21807",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1778899,
            "range": "± 80838",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1790449,
            "range": "± 74029",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5920930,
            "range": "± 380483",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7634938,
            "range": "± 260651",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8825210,
            "range": "± 562491",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7226739,
            "range": "± 312353",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9379730,
            "range": "± 327467",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10452053,
            "range": "± 420789",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4807789,
            "range": "± 266963",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6127988,
            "range": "± 307675",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7469792,
            "range": "± 466144",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2836081,
            "range": "± 70190",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3747435,
            "range": "± 212760",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4801098,
            "range": "± 259983",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7488260,
            "range": "± 228089",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8472283,
            "range": "± 303602",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8810500,
            "range": "± 407576",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4452748,
            "range": "± 178560",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5896455,
            "range": "± 169506",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6931305,
            "range": "± 343670",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2511521,
            "range": "± 104450",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3795423,
            "range": "± 202363",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4708883,
            "range": "± 242052",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2695860,
            "range": "± 92282",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4225920,
            "range": "± 163866",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5283549,
            "range": "± 14060",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5364151,
            "range": "± 323495",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7151243,
            "range": "± 260182",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8321247,
            "range": "± 473845",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e52958ae0a441bc2c19772b894298c9b90fcc006",
          "message": "fix(keyboard): prevent mini keyboard label selection and iPad text zoom bubble (#592)",
          "timestamp": "2026-12-30T23:23:56-05:00",
          "tree_id": "a3fb61afdb3dcf3ab7b50e009e643e62ffedd468",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/e52958ae0a441bc2c19772b894298c9b90fcc006"
        },
        "date": 1798691571054,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2722112,
            "range": "± 40985",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3974763,
            "range": "± 68773",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4820892,
            "range": "± 89665",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2272510,
            "range": "± 53394",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2314182,
            "range": "± 30178",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2331887,
            "range": "± 33790",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7672443,
            "range": "± 128440",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9877486,
            "range": "± 142632",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11429847,
            "range": "± 133890",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9360127,
            "range": "± 269443",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12192918,
            "range": "± 174259",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 13540088,
            "range": "± 193600",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6086296,
            "range": "± 74001",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7899117,
            "range": "± 103038",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8914995,
            "range": "± 167341",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3738261,
            "range": "± 66867",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4968113,
            "range": "± 66227",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5623461,
            "range": "± 74161",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9642750,
            "range": "± 142924",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11028906,
            "range": "± 134094",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11549037,
            "range": "± 179955",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5788889,
            "range": "± 76660",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7846349,
            "range": "± 105493",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9204076,
            "range": "± 100547",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3374069,
            "range": "± 73812",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5124870,
            "range": "± 68474",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6311899,
            "range": "± 108543",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3540753,
            "range": "± 71564",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5581280,
            "range": "± 83162",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 6934645,
            "range": "± 90825",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6996657,
            "range": "± 119490",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9357233,
            "range": "± 129723",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 10930307,
            "range": "± 145748",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7255baf9c8c6b0e87cb183a1f5b70b1a3971e38c",
          "message": "feat(keyboard): visualize velocity and aftertouch via held key color opacity (#593)\n\n* feat(keyboard): visualize velocity and aftertouch via held key color opacity\n\n* style(keyboard): deepen held key highlight color and raise minimum opacity",
          "timestamp": "2026-12-31T04:40:30Z",
          "tree_id": "abba27b35bc06069a9d5b52c38d65225d78e26c6",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/7255baf9c8c6b0e87cb183a1f5b70b1a3971e38c"
        },
        "date": 1798692594718,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2027377,
            "range": "± 91221",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 2963343,
            "range": "± 95720",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3554561,
            "range": "± 84363",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1741722,
            "range": "± 50660",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1738382,
            "range": "± 28614",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1799744,
            "range": "± 27712",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5341952,
            "range": "± 110622",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 6957761,
            "range": "± 110506",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8170256,
            "range": "± 260545",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6612081,
            "range": "± 130669",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 8633695,
            "range": "± 350131",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 9579662,
            "range": "± 257135",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4247018,
            "range": "± 51558",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5462312,
            "range": "± 126979",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6169924,
            "range": "± 149069",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2539194,
            "range": "± 56532",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3323959,
            "range": "± 37996",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3855244,
            "range": "± 180936",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6903297,
            "range": "± 263154",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7982794,
            "range": "± 174901",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8284990,
            "range": "± 162420",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4070783,
            "range": "± 41163",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5461734,
            "range": "± 123696",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6297943,
            "range": "± 118307",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2312573,
            "range": "± 66882",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3644803,
            "range": "± 81288",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4454813,
            "range": "± 145139",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2486851,
            "range": "± 141611",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3868350,
            "range": "± 80102",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4989716,
            "range": "± 393086",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4768747,
            "range": "± 88116",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6429916,
            "range": "± 222893",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7527183,
            "range": "± 228654",
            "unit": "ns/iter"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "fpbrault@gmail.com",
            "name": "Felix Perron-Brault",
            "username": "fpbrault"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4e1fe4a51abc12bd39821d2ff8778a0a3db38806",
          "message": "fix(auv3): apply iPad standalone buffer size live and isolate hosted AUv3 (#590)\n\n* fix(auv3): apply iPad standalone buffer size live and isolate hosted AUv3\n\n* fix(auv3): recreate audio graph on media reset and respect interruption shouldResume",
          "timestamp": "2026-12-31T04:56:02Z",
          "tree_id": "2bbfe0aa643ae2383c9536cebc5190c5c8491d33",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/4e1fe4a51abc12bd39821d2ff8778a0a3db38806"
        },
        "date": 1798693495118,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2602831,
            "range": "± 81941",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3782485,
            "range": "± 154482",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4577595,
            "range": "± 132777",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2152962,
            "range": "± 59161",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2170187,
            "range": "± 65004",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2228216,
            "range": "± 76329",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7406658,
            "range": "± 211524",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9586632,
            "range": "± 337467",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11028931,
            "range": "± 325707",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9050144,
            "range": "± 228105",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11822888,
            "range": "± 329442",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12984622,
            "range": "± 355887",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5980307,
            "range": "± 158447",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7691293,
            "range": "± 255151",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8712982,
            "range": "± 269553",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3611575,
            "range": "± 103173",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4933720,
            "range": "± 210066",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5404667,
            "range": "± 189018",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9459291,
            "range": "± 371568",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 10543999,
            "range": "± 334369",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11084551,
            "range": "± 335167",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5598693,
            "range": "± 148666",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7482468,
            "range": "± 216372",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8679160,
            "range": "± 251740",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3301852,
            "range": "± 113485",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4925807,
            "range": "± 162501",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6130530,
            "range": "± 240535",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3519409,
            "range": "± 84924",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5488211,
            "range": "± 180525",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 6830152,
            "range": "± 230286",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6896507,
            "range": "± 200303",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9051461,
            "range": "± 311546",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 10565820,
            "range": "± 263221",
            "unit": "ns/iter"
          }
        ]
      }
    ]
  }
}