window.BENCHMARK_DATA = {
  "lastUpdate": 1797794604776,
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
          "id": "c4087bca50b80f531140f196fc42854af9b38cf7",
          "message": "feat(fx): match Advanced row controls to Simple mode (#468)\n\n* feat(fx): match Advanced row controls to Simple mode\n\n* feat(fx): stack power and grip beside the Advanced effect picker",
          "timestamp": "2026-12-18T10:05:38-05:00",
          "tree_id": "464010c5e8aebd9438a8444379fe4a2c2aca6909",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/c4087bca50b80f531140f196fc42854af9b38cf7"
        },
        "date": 1797606896362,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2349343,
            "range": "± 29578",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3230069,
            "range": "± 98639",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3799270,
            "range": "± 81893",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1990669,
            "range": "± 92939",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2012895,
            "range": "± 70480",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2037524,
            "range": "± 67272",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6021690,
            "range": "± 112445",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7568037,
            "range": "± 456646",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8716200,
            "range": "± 199441",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6738354,
            "range": "± 61123",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 8869050,
            "range": "± 227041",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10141357,
            "range": "± 227412",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4573762,
            "range": "± 269845",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5814096,
            "range": "± 73499",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6556521,
            "range": "± 122780",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2138122,
            "range": "± 130615",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 2926754,
            "range": "± 49332",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3473826,
            "range": "± 37192",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5157913,
            "range": "± 75582",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 6872251,
            "range": "± 86659",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 7597152,
            "range": "± 216813",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3821100,
            "range": "± 43515",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5316908,
            "range": "± 118766",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6319717,
            "range": "± 47062",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2010778,
            "range": "± 25983",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3315770,
            "range": "± 51373",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4259960,
            "range": "± 157012",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2208678,
            "range": "± 119599",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3783761,
            "range": "± 100316",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4851041,
            "range": "± 101125",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4593296,
            "range": "± 106779",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6497876,
            "range": "± 155797",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7467029,
            "range": "± 493774",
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
          "id": "31d1d47be29bd5c6e9c8c485534ce1256a3b73d2",
          "message": "feat(ui): use CZ buttons for FX and LFO selectors (#469)\n\n* feat(ui): use CZ buttons for FX and LFO selectors\n\n* fix(fx): show filter response icons and wire dB slopes to the engine\n\n* test(fx): exercise the engine parameter keys in filter traces",
          "timestamp": "2026-12-18T10:35:26-05:00",
          "tree_id": "41912f325b30331b8b3e1d78924251071856928a",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/31d1d47be29bd5c6e9c8c485534ce1256a3b73d2"
        },
        "date": 1797608732923,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2303115,
            "range": "± 10130",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3287845,
            "range": "± 10841",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3975425,
            "range": "± 242729",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1934487,
            "range": "± 3899",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1964731,
            "range": "± 6043",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1980563,
            "range": "± 6430",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6408731,
            "range": "± 16945",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8182008,
            "range": "± 17119",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9431391,
            "range": "± 35041",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7182126,
            "range": "± 16624",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9528761,
            "range": "± 21073",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10737259,
            "range": "± 30248",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4967966,
            "range": "± 13581",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6305029,
            "range": "± 16602",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7157537,
            "range": "± 24894",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2767725,
            "range": "± 7164",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3683140,
            "range": "± 10090",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4306861,
            "range": "± 6016",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5977625,
            "range": "± 17600",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7659812,
            "range": "± 16551",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8399577,
            "range": "± 18511",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4420642,
            "range": "± 20275",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5949079,
            "range": "± 27559",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7029940,
            "range": "± 21328",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2379508,
            "range": "± 7479",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3707972,
            "range": "± 14394",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4677788,
            "range": "± 15943",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2609237,
            "range": "± 5957",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4201534,
            "range": "± 9235",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5328604,
            "range": "± 12661",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5235463,
            "range": "± 15699",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7104759,
            "range": "± 28313",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8247074,
            "range": "± 26471",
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
          "id": "5fb3ba6f319eb9e5eaa2c46e7d25bff1620bc871",
          "message": "ci: use one Bun lockfile and isolate Renovate repairs (#452)",
          "timestamp": "2026-12-18T15:40:52Z",
          "tree_id": "1444ca6d63fc38fc6148bb987f5ffd7ebd948dcf",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/5fb3ba6f319eb9e5eaa2c46e7d25bff1620bc871"
        },
        "date": 1797609012142,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3088213,
            "range": "± 38976",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4145673,
            "range": "± 231111",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4826283,
            "range": "± 41412",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2707661,
            "range": "± 142390",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2706234,
            "range": "± 20428",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2708158,
            "range": "± 39598",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7819008,
            "range": "± 43175",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9809575,
            "range": "± 94486",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11050685,
            "range": "± 160742",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8878015,
            "range": "± 55632",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11500693,
            "range": "± 48807",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12863989,
            "range": "± 176311",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6149392,
            "range": "± 65726",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7581237,
            "range": "± 63159",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8371750,
            "range": "± 34744",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3085487,
            "range": "± 55616",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4055895,
            "range": "± 101403",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4799470,
            "range": "± 98872",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7036935,
            "range": "± 72913",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8960453,
            "range": "± 163174",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9821820,
            "range": "± 43906",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5187731,
            "range": "± 71637",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6866962,
            "range": "± 88363",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7999992,
            "range": "± 211275",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2707518,
            "range": "± 57797",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4120798,
            "range": "± 30159",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5065017,
            "range": "± 39035",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2911250,
            "range": "± 21343",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4648664,
            "range": "± 50989",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5962448,
            "range": "± 84707",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6120071,
            "range": "± 30776",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8296043,
            "range": "± 131636",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9641508,
            "range": "± 75306",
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
          "id": "ac69be243385d8a135a6c412affeabdfbbd7644c",
          "message": "chore(deps): update cargo non-major dependencies (#455)\n\nCo-authored-by: renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-18T11:07:02-05:00",
          "tree_id": "d48820996bf25505dc448930efcf87f042e471b0",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/ac69be243385d8a135a6c412affeabdfbbd7644c"
        },
        "date": 1797610636905,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2313339,
            "range": "± 36461",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3302908,
            "range": "± 6325",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3989208,
            "range": "± 7212",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1951759,
            "range": "± 9290",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1976344,
            "range": "± 6372",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1997900,
            "range": "± 5537",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6392163,
            "range": "± 15160",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8189457,
            "range": "± 25430",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9415769,
            "range": "± 15897",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7219944,
            "range": "± 25818",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9494848,
            "range": "± 18447",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10732684,
            "range": "± 20931",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5025290,
            "range": "± 13401",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6390031,
            "range": "± 19067",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7218036,
            "range": "± 14126",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2778145,
            "range": "± 11800",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3696327,
            "range": "± 5194",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4310684,
            "range": "± 6605",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5986587,
            "range": "± 21827",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7671188,
            "range": "± 16088",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8416131,
            "range": "± 30029",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4452333,
            "range": "± 11460",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5959046,
            "range": "± 20435",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7039812,
            "range": "± 21338",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2404544,
            "range": "± 8063",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3774056,
            "range": "± 24949",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4742889,
            "range": "± 15220",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2620161,
            "range": "± 4275",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4225610,
            "range": "± 17773",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5358421,
            "range": "± 19344",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5276975,
            "range": "± 15961",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7183967,
            "range": "± 16370",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8339419,
            "range": "± 16520",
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
          "id": "ba54acd3061f4bd0f151c0f197ea3998d33d1898",
          "message": "feat: adjust wheel and panel sizing (#471)",
          "timestamp": "2026-12-18T16:13:12Z",
          "tree_id": "9241b62278c144a7871f8e49e14367fefacaf770",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/ba54acd3061f4bd0f151c0f197ea3998d33d1898"
        },
        "date": 1797610959329,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2991112,
            "range": "± 15849",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4264340,
            "range": "± 69416",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 5147784,
            "range": "± 37660",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2632176,
            "range": "± 46779",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2658545,
            "range": "± 51016",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2686698,
            "range": "± 10186",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 8814557,
            "range": "± 172817",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 10993002,
            "range": "± 145000",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 12823609,
            "range": "± 479907",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9885363,
            "range": "± 166115",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12773448,
            "range": "± 52068",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 14404713,
            "range": "± 120963",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6512320,
            "range": "± 75571",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 8373328,
            "range": "± 30584",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 9490109,
            "range": "± 100591",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3728441,
            "range": "± 13811",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4967085,
            "range": "± 29830",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5773951,
            "range": "± 36646",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 8013369,
            "range": "± 24662",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 10307495,
            "range": "± 155641",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11352439,
            "range": "± 146253",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5760917,
            "range": "± 50034",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 7788191,
            "range": "± 62778",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9195011,
            "range": "± 35660",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3170567,
            "range": "± 44195",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4964872,
            "range": "± 32363",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6234219,
            "range": "± 28868",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3368415,
            "range": "± 14835",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5478374,
            "range": "± 41752",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 6945326,
            "range": "± 28554",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6980717,
            "range": "± 42140",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9566614,
            "range": "± 237089",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 11109645,
            "range": "± 59051",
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
          "id": "c0f24d84eb54657e699f6f56bf8569e7453843a3",
          "message": "feat(ui): add a two-line dot-matrix LCD to the synth header (#453)\n\n* feat(ui): add a two-line dot-matrix LCD to the synth header\n\n* fix(ui): restore featured stars and show active preset filters on the LCD\n\n* feat(ui): pair the LCD with scope colors and add Jade\n\n* fix(ui): widen the preset LCD and preserve dot proportions beside master volume\n\n* update engine\n\n* fix(ui): keep LCD feedback consistent and restore preset button backgrounds",
          "timestamp": "2026-12-18T23:01:46Z",
          "tree_id": "0b2343c48f9a7194cea95a4c0aeaad96d0c9f363",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/c0f24d84eb54657e699f6f56bf8569e7453843a3"
        },
        "date": 1797635503959,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2290797,
            "range": "± 16139",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3292333,
            "range": "± 16201",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3971329,
            "range": "± 16667",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1937892,
            "range": "± 14129",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1960893,
            "range": "± 14796",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1981679,
            "range": "± 13393",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6375670,
            "range": "± 24309",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8165838,
            "range": "± 27560",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9398627,
            "range": "± 35616",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7196715,
            "range": "± 21981",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9465779,
            "range": "± 34695",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10695826,
            "range": "± 34125",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5010916,
            "range": "± 25552",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6360201,
            "range": "± 33170",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7206095,
            "range": "± 36812",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2764235,
            "range": "± 8384",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3685785,
            "range": "± 24801",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4298546,
            "range": "± 8165",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5958422,
            "range": "± 9886",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7631817,
            "range": "± 11217",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8388417,
            "range": "± 13782",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4434604,
            "range": "± 34761",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5932457,
            "range": "± 40937",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6999688,
            "range": "± 52566",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2400552,
            "range": "± 6076",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3779205,
            "range": "± 12053",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4742888,
            "range": "± 8691",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2599125,
            "range": "± 8791",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4195451,
            "range": "± 10147",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5309267,
            "range": "± 17070",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5246436,
            "range": "± 17204",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7145686,
            "range": "± 30295",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8304028,
            "range": "± 21613",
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
          "id": "bf374de5fc64b99535d6adc7b6d564d418be4025",
          "message": "feat(presets): share library filters and audition sounds in quick select (#370)",
          "timestamp": "2026-12-18T23:12:35Z",
          "tree_id": "a0c89f87cc5b9f3c377bfa812bc049ab936c0ba0",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/bf374de5fc64b99535d6adc7b6d564d418be4025"
        },
        "date": 1797636145212,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2288796,
            "range": "± 39433",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3276940,
            "range": "± 25192",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3966321,
            "range": "± 198977",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1934032,
            "range": "± 4030",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1954393,
            "range": "± 6710",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1969932,
            "range": "± 5493",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6361041,
            "range": "± 11016",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8171621,
            "range": "± 14451",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9396306,
            "range": "± 31502",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7171655,
            "range": "± 33695",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9464867,
            "range": "± 18448",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10689960,
            "range": "± 33349",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4975138,
            "range": "± 30105",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6341493,
            "range": "± 103465",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7199761,
            "range": "± 16530",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2766631,
            "range": "± 6308",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3686229,
            "range": "± 8796",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4309626,
            "range": "± 5934",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5952655,
            "range": "± 11780",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7617029,
            "range": "± 10520",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8366293,
            "range": "± 12594",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4409763,
            "range": "± 12755",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5921879,
            "range": "± 15499",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6986082,
            "range": "± 23526",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2387649,
            "range": "± 5355",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3752365,
            "range": "± 10654",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4723965,
            "range": "± 15767",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2591157,
            "range": "± 5123",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4193582,
            "range": "± 4656",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5312343,
            "range": "± 17063",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5269563,
            "range": "± 13130",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7190127,
            "range": "± 19997",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8316710,
            "range": "± 21895",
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
          "id": "07ac921c6965b9729b772374a5126601cac4e309",
          "message": "feat(eq): edit eight bands directly on the Advanced EQ graph (#465)",
          "timestamp": "2026-12-18T23:20:20Z",
          "tree_id": "57d580641982ecf1c51c6a2b0bf4209d48ede3e1",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/07ac921c6965b9729b772374a5126601cac4e309"
        },
        "date": 1797636592095,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3921298,
            "range": "± 49540",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5485911,
            "range": "± 109778",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6504685,
            "range": "± 32413",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3305901,
            "range": "± 27500",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3320138,
            "range": "± 18162",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3337432,
            "range": "± 109827",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 10492990,
            "range": "± 97176",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 13688196,
            "range": "± 126872",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 15717877,
            "range": "± 59632",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11834441,
            "range": "± 147840",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 15760912,
            "range": "± 95718",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 17733099,
            "range": "± 118769",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 8034058,
            "range": "± 41059",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9223280,
            "range": "± 75302",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10448046,
            "range": "± 70512",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4178998,
            "range": "± 51508",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5634892,
            "range": "± 30726",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6611475,
            "range": "± 92154",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9980517,
            "range": "± 51467",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 13026228,
            "range": "± 82203",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 14250972,
            "range": "± 90672",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 7080410,
            "range": "± 63562",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9487781,
            "range": "± 136800",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 11168042,
            "range": "± 55774",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3849853,
            "range": "± 60633",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5998700,
            "range": "± 58936",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7511661,
            "range": "± 53392",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4010986,
            "range": "± 54236",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6391540,
            "range": "± 87318",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8081465,
            "range": "± 56566",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8444158,
            "range": "± 106735",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11707108,
            "range": "± 122971",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 13691484,
            "range": "± 77393",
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
          "id": "a2fb1642c3515cd5aeabb5995284f643bc261ba0",
          "message": "feat(ui): redesign the MOD console with Routes and Matrix views (#470)\n\n* feat(ui): redesign MOD sources and add a Routes view alongside Matrix\n\n* test(ui): verify Random omits the unavailable preset control\n\n* fix(ui): fit MOD to keyboard resizing and refresh Matrix and envelope controls\n\n* refactor(ui): centralize routing in MOD and stabilize preview geometry\n\n* feat(ui): edit route endpoints and depth inline without a bypass switch",
          "timestamp": "2026-12-19T15:06:25Z",
          "tree_id": "0017022fd6db7035af0fcc57a5323063888be2ce",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/a2fb1642c3515cd5aeabb5995284f643bc261ba0"
        },
        "date": 1797693345452,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3826489,
            "range": "± 41544",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5375114,
            "range": "± 86104",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6418993,
            "range": "± 30144",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3227577,
            "range": "± 15808",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3239552,
            "range": "± 28110",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3265194,
            "range": "± 191552",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 10271003,
            "range": "± 55100",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 13391529,
            "range": "± 96499",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 15414109,
            "range": "± 105247",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11794627,
            "range": "± 127416",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 15719551,
            "range": "± 91140",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 17675150,
            "range": "± 84202",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 8144592,
            "range": "± 39530",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9433673,
            "range": "± 57319",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10772754,
            "range": "± 61966",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4011732,
            "range": "± 19184",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5440575,
            "range": "± 42357",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6413426,
            "range": "± 54276",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 10096867,
            "range": "± 52490",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 13347696,
            "range": "± 142554",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 14687257,
            "range": "± 147105",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 7055774,
            "range": "± 37394",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9657709,
            "range": "± 27782",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 11392230,
            "range": "± 38866",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3948459,
            "range": "± 12488",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 6313457,
            "range": "± 23168",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7907345,
            "range": "± 50842",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3934429,
            "range": "± 18954",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6389573,
            "range": "± 41057",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8091745,
            "range": "± 59296",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8382434,
            "range": "± 86834",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11656118,
            "range": "± 161933",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 13589195,
            "range": "± 224853",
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
          "id": "e81377c6c71d805ffbd92ea9dbb3184844d1c989",
          "message": "feat(presets): complete factory performance macros and restore FX defaults at zero modulation (#472)\n\nfeat(presets): complete factory macro mappings and restore FX defaults at zero modulation",
          "timestamp": "2026-12-19T16:31:40-05:00",
          "tree_id": "807f7c5dac748a9a9c49d261806696ca2b6833ba",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/e81377c6c71d805ffbd92ea9dbb3184844d1c989"
        },
        "date": 1797716471977,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3812451,
            "range": "± 22651",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5384592,
            "range": "± 136870",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6490496,
            "range": "± 56353",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3265523,
            "range": "± 20437",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3280154,
            "range": "± 15998",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3294425,
            "range": "± 19542",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 10040111,
            "range": "± 48057",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12831124,
            "range": "± 54621",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14625100,
            "range": "± 57792",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11272826,
            "range": "± 147411",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14930047,
            "range": "± 130882",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16695315,
            "range": "± 166988",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7901346,
            "range": "± 44748",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9852579,
            "range": "± 47952",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10102353,
            "range": "± 103633",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4057781,
            "range": "± 50887",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5565362,
            "range": "± 73282",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6612785,
            "range": "± 50292",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9590227,
            "range": "± 85302",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 12334724,
            "range": "± 63805",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13449305,
            "range": "± 171878",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 7005530,
            "range": "± 48810",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9344250,
            "range": "± 45488",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10810544,
            "range": "± 58495",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3897112,
            "range": "± 21333",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 6031424,
            "range": "± 64852",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7307684,
            "range": "± 72349",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4096399,
            "range": "± 31172",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6665552,
            "range": "± 62629",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8451614,
            "range": "± 192010",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8266436,
            "range": "± 74741",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11103698,
            "range": "± 62916",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12994734,
            "range": "± 71177",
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
          "id": "ef0d4c1c66189aa2b996da767fcc19831a91de20",
          "message": "chore(deps): update dependency @biomejs/biome to v2.6.11 (#454)\n\nCo-authored-by: renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-19T16:53:57-05:00",
          "tree_id": "5d08e0041e60007e0459238aaa61b5e743afce01",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/ef0d4c1c66189aa2b996da767fcc19831a91de20"
        },
        "date": 1797717806692,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2188608,
            "range": "± 54622",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3080292,
            "range": "± 88837",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3675606,
            "range": "± 72465",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1881758,
            "range": "± 68401",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1899424,
            "range": "± 74798",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1946779,
            "range": "± 49880",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5809479,
            "range": "± 144540",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7392464,
            "range": "± 133047",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8510590,
            "range": "± 406118",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6402836,
            "range": "± 243871",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 8507993,
            "range": "± 330735",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 9661414,
            "range": "± 207072",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4334994,
            "range": "± 349120",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5647680,
            "range": "± 69192",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6377262,
            "range": "± 48571",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2088128,
            "range": "± 38055",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 2896274,
            "range": "± 87111",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3383895,
            "range": "± 93947",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5128338,
            "range": "± 125122",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 6635722,
            "range": "± 285578",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 7225740,
            "range": "± 123329",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3571113,
            "range": "± 149133",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 4920523,
            "range": "± 80350",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 5979544,
            "range": "± 245227",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 1927360,
            "range": "± 60397",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3165135,
            "range": "± 59264",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 3970597,
            "range": "± 102690",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2089482,
            "range": "± 55200",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3543163,
            "range": "± 65080",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4543252,
            "range": "± 191166",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4415645,
            "range": "± 35753",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6103642,
            "range": "± 433290",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7228051,
            "range": "± 326941",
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
          "id": "7ea1e689b335a9b97a41879546dca61a2c81f103",
          "message": "feat(presets): migrate factory sounds to instance-aware FX routing (#476)\n\nfeat(presets): migrate factory sounds to instance-aware FX routing and verify reordering",
          "timestamp": "2026-12-20T08:33:41-05:00",
          "tree_id": "ab95d461d26fa44cbc3ff27a08c9652e75300b45",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/7ea1e689b335a9b97a41879546dca61a2c81f103"
        },
        "date": 1797774198627,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3894386,
            "range": "± 143394",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5408544,
            "range": "± 115021",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6472963,
            "range": "± 59969",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3293440,
            "range": "± 69030",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3317765,
            "range": "± 94255",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3325553,
            "range": "± 21939",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9931509,
            "range": "± 69543",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12702396,
            "range": "± 70995",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14559336,
            "range": "± 60667",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11256730,
            "range": "± 60922",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14867417,
            "range": "± 64905",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16691395,
            "range": "± 79072",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7884340,
            "range": "± 49757",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9896721,
            "range": "± 263240",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10234222,
            "range": "± 62741",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4078335,
            "range": "± 48462",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5497966,
            "range": "± 89558",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6553264,
            "range": "± 65394",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9188767,
            "range": "± 66999",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11992351,
            "range": "± 571299",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13148278,
            "range": "± 292789",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6871640,
            "range": "± 62815",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9165304,
            "range": "± 62944",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10702982,
            "range": "± 59728",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3794004,
            "range": "± 29008",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5865087,
            "range": "± 231724",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7224872,
            "range": "± 46888",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4029619,
            "range": "± 21188",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6487465,
            "range": "± 148751",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8147006,
            "range": "± 30181",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8000947,
            "range": "± 32939",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 10958591,
            "range": "± 136017",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12707989,
            "range": "± 79628",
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
          "id": "fe80d8bd30470cbd4e891078306f2dc4bff60c2e",
          "message": "fix(release): rebuild and verify engine WASM before tagging version bumps (#478)",
          "timestamp": "2026-12-20T08:54:17-05:00",
          "tree_id": "4091d1ef191a018c7741aef85884e87b2faa9394",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/fe80d8bd30470cbd4e891078306f2dc4bff60c2e"
        },
        "date": 1797775410673,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3044054,
            "range": "± 32698",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4119524,
            "range": "± 317982",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4813220,
            "range": "± 32451",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2612038,
            "range": "± 42085",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2615448,
            "range": "± 34034",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2641972,
            "range": "± 27467",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7700765,
            "range": "± 60570",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9626718,
            "range": "± 57308",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10868599,
            "range": "± 51170",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8876517,
            "range": "± 166672",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11377713,
            "range": "± 216873",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12645728,
            "range": "± 281066",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6049048,
            "range": "± 22395",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7429502,
            "range": "± 50407",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8249877,
            "range": "± 47857",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2947187,
            "range": "± 11096",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3994843,
            "range": "± 10592",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4682286,
            "range": "± 238881",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7027711,
            "range": "± 54854",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8919211,
            "range": "± 20768",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9733252,
            "range": "± 27187",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5123372,
            "range": "± 21765",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6781934,
            "range": "± 25090",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7922346,
            "range": "± 26061",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2627304,
            "range": "± 12717",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4056818,
            "range": "± 27041",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5033567,
            "range": "± 33952",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2813625,
            "range": "± 21350",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4570268,
            "range": "± 21168",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5844473,
            "range": "± 41203",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6066153,
            "range": "± 24709",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8193240,
            "range": "± 14202",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9473039,
            "range": "± 42613",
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
          "id": "2a91fa829fc8003b088b0127419fa8e5b73f80df",
          "message": "fix(release): replace Gumroad installers without clearing customer downloads (#480)\n\n* fix(release): replace Gumroad installers without clearing customer downloads\n\n* test(ci): run release script tests in the unit test suite",
          "timestamp": "2026-12-20T14:05:31Z",
          "tree_id": "bd4c555941aa6235795c32e08c29a44e7b801978",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/2a91fa829fc8003b088b0127419fa8e5b73f80df"
        },
        "date": 1797776084839,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3844042,
            "range": "± 40774",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5392628,
            "range": "± 167664",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6476201,
            "range": "± 56379",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3258595,
            "range": "± 36659",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3257625,
            "range": "± 35622",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3277570,
            "range": "± 14228",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9971103,
            "range": "± 117672",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12725712,
            "range": "± 53771",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14563885,
            "range": "± 97032",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11178085,
            "range": "± 55000",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14737970,
            "range": "± 114220",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16602270,
            "range": "± 125544",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7828964,
            "range": "± 64921",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9846015,
            "range": "± 93907",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10110939,
            "range": "± 83833",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4002918,
            "range": "± 51041",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5422520,
            "range": "± 78430",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6401891,
            "range": "± 58338",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9037216,
            "range": "± 41175",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11722339,
            "range": "± 32501",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 12851415,
            "range": "± 53821",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6804341,
            "range": "± 45418",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9157413,
            "range": "± 123236",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10681417,
            "range": "± 126617",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3716264,
            "range": "± 12511",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5794650,
            "range": "± 47127",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7202630,
            "range": "± 91646",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4006911,
            "range": "± 23660",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6441034,
            "range": "± 60069",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8135700,
            "range": "± 52736",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7963366,
            "range": "± 71117",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 10898703,
            "range": "± 124652",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12703110,
            "range": "± 128627",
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
          "id": "7ea1e689b335a9b97a41879546dca61a2c81f103",
          "message": "feat(presets): migrate factory sounds to instance-aware FX routing (#476)\n\nfeat(presets): migrate factory sounds to instance-aware FX routing and verify reordering",
          "timestamp": "2026-12-20T08:33:41-05:00",
          "tree_id": "ab95d461d26fa44cbc3ff27a08c9652e75300b45",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/7ea1e689b335a9b97a41879546dca61a2c81f103"
        },
        "date": 1797776469078,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3636531,
            "range": "± 33785",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5481799,
            "range": "± 59178",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6704440,
            "range": "± 60743",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2692810,
            "range": "± 19200",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2721175,
            "range": "± 25464",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2749055,
            "range": "± 17160",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 8793125,
            "range": "± 164882",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 11376005,
            "range": "± 102921",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 13087110,
            "range": "± 129404",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9681401,
            "range": "± 53645",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12713542,
            "range": "± 64551",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 14439862,
            "range": "± 163849",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7101843,
            "range": "± 48696",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9461245,
            "range": "± 71686",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10829122,
            "range": "± 66851",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4224382,
            "range": "± 52422",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5965790,
            "range": "± 44542",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 7117401,
            "range": "± 80583",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7954954,
            "range": "± 57235",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 10256822,
            "range": "± 70230",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11323748,
            "range": "± 55956",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5921227,
            "range": "± 35229",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 8007098,
            "range": "± 77514",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9460568,
            "range": "± 40818",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3602315,
            "range": "± 19074",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5777135,
            "range": "± 40756",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7215176,
            "range": "± 88792",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3683999,
            "range": "± 30409",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6057606,
            "range": "± 61298",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 7645253,
            "range": "± 86086",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7099094,
            "range": "± 85118",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9755207,
            "range": "± 161783",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 11450316,
            "range": "± 206009",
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
          "id": "2a91fa829fc8003b088b0127419fa8e5b73f80df",
          "message": "fix(release): replace Gumroad installers without clearing customer downloads (#480)\n\n* fix(release): replace Gumroad installers without clearing customer downloads\n\n* test(ci): run release script tests in the unit test suite",
          "timestamp": "2026-12-20T14:05:31Z",
          "tree_id": "bd4c555941aa6235795c32e08c29a44e7b801978",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/2a91fa829fc8003b088b0127419fa8e5b73f80df"
        },
        "date": 1797776684298,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3051999,
            "range": "± 65652",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4096416,
            "range": "± 66931",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4959095,
            "range": "± 31841",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2648472,
            "range": "± 37724",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2641922,
            "range": "± 34918",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2643159,
            "range": "± 27685",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7698630,
            "range": "± 221402",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9623248,
            "range": "± 67564",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10894889,
            "range": "± 196864",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8730527,
            "range": "± 52702",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11222803,
            "range": "± 61686",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12669522,
            "range": "± 356482",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6088366,
            "range": "± 65355",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7427443,
            "range": "± 79843",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8235616,
            "range": "± 83473",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2955100,
            "range": "± 76067",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4002305,
            "range": "± 31435",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4681420,
            "range": "± 32611",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6980245,
            "range": "± 83946",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 9007509,
            "range": "± 36957",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9852759,
            "range": "± 172631",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5237394,
            "range": "± 72839",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6911479,
            "range": "± 61444",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8042922,
            "range": "± 54279",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2684557,
            "range": "± 30053",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4148695,
            "range": "± 68336",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5150215,
            "range": "± 46301",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2892124,
            "range": "± 47336",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4680055,
            "range": "± 52027",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5967991,
            "range": "± 29459",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6128536,
            "range": "± 56020",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8243710,
            "range": "± 130665",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9575874,
            "range": "± 115930",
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
          "id": "92dc8357f34a5201fbae23faae6d6d2b7cb000e4",
          "message": "chore(release): v0.10.0 (#482)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-20T14:16:06Z",
          "tree_id": "1b42817bf64677102446a529a267b6c5c4821ea7",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/92dc8357f34a5201fbae23faae6d6d2b7cb000e4"
        },
        "date": 1797776741968,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2613839,
            "range": "± 76755",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3714342,
            "range": "± 14797",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4470465,
            "range": "± 23192",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2191284,
            "range": "± 10180",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2207407,
            "range": "± 13265",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2228263,
            "range": "± 11399",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7201352,
            "range": "± 41953",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9223962,
            "range": "± 70482",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10622127,
            "range": "± 31565",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8097952,
            "range": "± 36721",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 10659342,
            "range": "± 30040",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12101699,
            "range": "± 127458",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 5664533,
            "range": "± 18476",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7229533,
            "range": "± 46775",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8213971,
            "range": "± 38081",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3167991,
            "range": "± 7464",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4217414,
            "range": "± 117439",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4918747,
            "range": "± 584116",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6667510,
            "range": "± 34955",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8567040,
            "range": "± 24442",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9430244,
            "range": "± 22441",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4990920,
            "range": "± 19717",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6707792,
            "range": "± 237424",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7945370,
            "range": "± 28890",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2797964,
            "range": "± 7816",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4335993,
            "range": "± 44251",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5421226,
            "range": "± 19606",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2934094,
            "range": "± 8924",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4731673,
            "range": "± 12922",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5979436,
            "range": "± 27015",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5879491,
            "range": "± 250365",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7999120,
            "range": "± 20623",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9293510,
            "range": "± 28846",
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
          "id": "1995a2d01fd6754ea97200ed7e6f686dd7a8a8da",
          "message": "fix(release): recognize unnamed Gumroad installers and retry metadata reads (#485)\n\nfix(release): recognize unnamed Gumroad installers and verify delayed attachments",
          "timestamp": "2026-12-20T13:59:38-05:00",
          "tree_id": "d8fe5d495bb15572d5aea2364de182ba48630dc7",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/1995a2d01fd6754ea97200ed7e6f686dd7a8a8da"
        },
        "date": 1797793734752,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2281174,
            "range": "± 39438",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3109937,
            "range": "± 94691",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3746369,
            "range": "± 105592",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1961225,
            "range": "± 23188",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1952290,
            "range": "± 85683",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1979903,
            "range": "± 87078",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5837904,
            "range": "± 258127",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7562798,
            "range": "± 60061",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8683934,
            "range": "± 474910",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6744564,
            "range": "± 183495",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 8692482,
            "range": "± 114502",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 9867964,
            "range": "± 461417",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4541740,
            "range": "± 68159",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5741562,
            "range": "± 355302",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6442612,
            "range": "± 167504",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2119367,
            "range": "± 63331",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 2952540,
            "range": "± 65523",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3463107,
            "range": "± 72512",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5067507,
            "range": "± 195157",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 6735583,
            "range": "± 357857",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 7343980,
            "range": "± 213433",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3694676,
            "range": "± 75640",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5157407,
            "range": "± 196431",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6174150,
            "range": "± 212301",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 1995312,
            "range": "± 137335",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3305516,
            "range": "± 45634",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4259072,
            "range": "± 430540",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2158665,
            "range": "± 14980",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3642732,
            "range": "± 67046",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4720604,
            "range": "± 288233",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4534635,
            "range": "± 70670",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6226854,
            "range": "± 136129",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7321525,
            "range": "± 77302",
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
          "id": "fb81e21449d0ae6af10dc40241963b08ae6fd814",
          "message": "fix(fx): change modulated effects without confirmation (#486)\n\n* fix(fx): change modulated effects without confirmation\n\n* test(fx): stub confirmation in environments without dialogs",
          "timestamp": "2026-12-20T14:08:38-05:00",
          "tree_id": "c1eca8343426f53edf280a6b60d4da602f43e482",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/fb81e21449d0ae6af10dc40241963b08ae6fd814"
        },
        "date": 1797794274334,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3831539,
            "range": "± 49966",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5370608,
            "range": "± 90445",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6410115,
            "range": "± 96017",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3229774,
            "range": "± 19159",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3240209,
            "range": "± 13279",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3260707,
            "range": "± 14203",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9842973,
            "range": "± 174298",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12654960,
            "range": "± 81094",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14510914,
            "range": "± 143610",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11282782,
            "range": "± 60397",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14855990,
            "range": "± 62636",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16702807,
            "range": "± 77229",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7877777,
            "range": "± 97607",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9861837,
            "range": "± 51649",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10127210,
            "range": "± 66432",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4042765,
            "range": "± 42348",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5443967,
            "range": "± 45760",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6386410,
            "range": "± 24964",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9065187,
            "range": "± 32311",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11784559,
            "range": "± 55452",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 12936721,
            "range": "± 60048",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6836111,
            "range": "± 48673",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9278819,
            "range": "± 72010",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10780523,
            "range": "± 82594",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3762575,
            "range": "± 19340",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5856553,
            "range": "± 49890",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7262993,
            "range": "± 47284",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4009724,
            "range": "± 21348",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6440927,
            "range": "± 46421",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8110075,
            "range": "± 50324",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7960127,
            "range": "± 39793",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 10944861,
            "range": "± 52250",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12764844,
            "range": "± 57995",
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
          "id": "b302f83b00867229e9eb8e7f281700c047cf2d88",
          "message": "chore(release): v0.10.1 (#487)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-20T19:14:08Z",
          "tree_id": "3fd69c9aa017ecac75092b85d9f204c6bb74dd28",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/b302f83b00867229e9eb8e7f281700c047cf2d88"
        },
        "date": 1797794602405,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3884024,
            "range": "± 97556",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5428846,
            "range": "± 127854",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6475290,
            "range": "± 35401",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3274616,
            "range": "± 35351",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3300038,
            "range": "± 31875",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3307794,
            "range": "± 15173",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9932940,
            "range": "± 175523",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12778361,
            "range": "± 75626",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14638258,
            "range": "± 91036",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11266915,
            "range": "± 54506",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14811843,
            "range": "± 67026",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16691645,
            "range": "± 70078",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7952549,
            "range": "± 69027",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 10052898,
            "range": "± 70581",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10346390,
            "range": "± 58236",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4160516,
            "range": "± 39833",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5600887,
            "range": "± 93771",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6560506,
            "range": "± 116561",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9291229,
            "range": "± 63041",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 12050796,
            "range": "± 79735",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13110053,
            "range": "± 207892",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6875137,
            "range": "± 135854",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9279382,
            "range": "± 51507",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10879768,
            "range": "± 76067",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3809884,
            "range": "± 46066",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5953745,
            "range": "± 80488",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7331630,
            "range": "± 66003",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4057558,
            "range": "± 37119",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6578279,
            "range": "± 60765",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8321966,
            "range": "± 54221",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8208405,
            "range": "± 81957",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11211403,
            "range": "± 65437",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12991111,
            "range": "± 188196",
            "unit": "ns/iter"
          }
        ]
      }
    ]
  }
}