window.BENCHMARK_DATA = {
  "lastUpdate": 1798040983243,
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
          "id": "81e747e8e9f3589bce9c6f4dc13e2bceeea3bf79",
          "message": "fix: preset arrows jumping from 001 to 042 on first load (#491)\n\nfix: use Quick Select order for preset navigation at startup",
          "timestamp": "2026-12-21T17:32:21Z",
          "tree_id": "c2bb328d2974b4141ddac39c0e0480c6c802110c",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/81e747e8e9f3589bce9c6f4dc13e2bceeea3bf79"
        },
        "date": 1797874911124,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3873144,
            "range": "± 20146",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5410625,
            "range": "± 103561",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6494226,
            "range": "± 40947",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3263367,
            "range": "± 32870",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3259420,
            "range": "± 15949",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3293162,
            "range": "± 14076",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9969169,
            "range": "± 145695",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12752758,
            "range": "± 63932",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14636541,
            "range": "± 67919",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11208913,
            "range": "± 48861",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14818577,
            "range": "± 63135",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16696864,
            "range": "± 403817",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7896401,
            "range": "± 39999",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9929953,
            "range": "± 39536",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10196752,
            "range": "± 52187",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4084679,
            "range": "± 42548",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5496958,
            "range": "± 127490",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6469316,
            "range": "± 48203",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9204792,
            "range": "± 58983",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11911317,
            "range": "± 163397",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13060534,
            "range": "± 55315",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6878210,
            "range": "± 40091",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9244318,
            "range": "± 103387",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10833597,
            "range": "± 97493",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3810452,
            "range": "± 21755",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5930580,
            "range": "± 32591",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7350257,
            "range": "± 49265",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4044676,
            "range": "± 40181",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6502633,
            "range": "± 54151",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8168385,
            "range": "± 45845",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8069326,
            "range": "± 71817",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11059955,
            "range": "± 49223",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12854801,
            "range": "± 41381",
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
          "id": "6fa4c1871260828c69a5a3a584cd9c4a37910571",
          "message": "feat(plugin): isolate the Linux editor from the audio host (#489)\n\n* feat(plugin): isolate Linux WebKit editors from the audio host\n\n* test(plugin): exercise editor IPC and recovery and package the Linux helper\n\n* test(plugin): pass the built editor path explicitly to the X11 test",
          "timestamp": "2026-12-21T19:23:38Z",
          "tree_id": "2c1cfa9a1c3f57e629c07e769774daf27288178f",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/6fa4c1871260828c69a5a3a584cd9c4a37910571"
        },
        "date": 1797881579638,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2264571,
            "range": "± 167267",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3099013,
            "range": "± 174417",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3744285,
            "range": "± 257395",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1853712,
            "range": "± 98702",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1878225,
            "range": "± 115220",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1887223,
            "range": "± 108798",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 5929329,
            "range": "± 39729",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7587243,
            "range": "± 447578",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 8711812,
            "range": "± 35550",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 6656125,
            "range": "± 23958",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 8818287,
            "range": "± 636832",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 9874891,
            "range": "± 55063",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4636209,
            "range": "± 277774",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 5893568,
            "range": "± 341622",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6660973,
            "range": "± 370687",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2601730,
            "range": "± 13998",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3956110,
            "range": "± 260648",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4086939,
            "range": "± 293796",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5615624,
            "range": "± 430160",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7038177,
            "range": "± 130127",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 7754105,
            "range": "± 579080",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4134533,
            "range": "± 311270",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5509936,
            "range": "± 284918",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6520323,
            "range": "± 447009",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2235768,
            "range": "± 35465",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3473943,
            "range": "± 146520",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4356305,
            "range": "± 132679",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2442786,
            "range": "± 189301",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3917559,
            "range": "± 251094",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4926920,
            "range": "± 67545",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4843188,
            "range": "± 308793",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6562647,
            "range": "± 264964",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7605585,
            "range": "± 340702",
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
          "id": "a077b9ce37df2130a71994797a89c5d9fcaf0ed3",
          "message": "ci(plugin): run Windows CLAP validation alongside VST3 (#493)",
          "timestamp": "2026-12-21T19:35:30Z",
          "tree_id": "23831c84f405d9effced3dffc9715782c195ba3f",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/a077b9ce37df2130a71994797a89c5d9fcaf0ed3"
        },
        "date": 1797882322719,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2301723,
            "range": "± 15708",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3278145,
            "range": "± 22654",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3965517,
            "range": "± 59533",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1934078,
            "range": "± 3931",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1952246,
            "range": "± 3557",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1970605,
            "range": "± 4770",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6323710,
            "range": "± 13840",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8119636,
            "range": "± 16081",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9361452,
            "range": "± 25523",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7140825,
            "range": "± 15231",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9390194,
            "range": "± 23998",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10597660,
            "range": "± 25042",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4940580,
            "range": "± 11154",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6284181,
            "range": "± 19575",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7111991,
            "range": "± 15951",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2756174,
            "range": "± 7818",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3655892,
            "range": "± 5505",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4269220,
            "range": "± 7399",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5899831,
            "range": "± 15362",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7564788,
            "range": "± 13972",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8310633,
            "range": "± 12854",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4388776,
            "range": "± 13125",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5895063,
            "range": "± 19654",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6967105,
            "range": "± 28071",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2383486,
            "range": "± 7131",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3711370,
            "range": "± 11261",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4644021,
            "range": "± 20016",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2589853,
            "range": "± 7967",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4163462,
            "range": "± 19506",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5267742,
            "range": "± 7643",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5163644,
            "range": "± 18491",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7038854,
            "range": "± 34953",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8157705,
            "range": "± 16101",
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
          "id": "dc9c7a08ca6f57a3563713b6b758a1123fa51a6a",
          "message": "chore(release): v0.11.0 (#496)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-21T19:58:35Z",
          "tree_id": "94439cdd3fbc165b62678d148c005188f3e58c3c",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/dc9c7a08ca6f57a3563713b6b758a1123fa51a6a"
        },
        "date": 1797883664180,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3842744,
            "range": "± 40322",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5384196,
            "range": "± 107297",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6421090,
            "range": "± 29503",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3237347,
            "range": "± 48367",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3245207,
            "range": "± 12687",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3263813,
            "range": "± 16373",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9936703,
            "range": "± 31386",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12822016,
            "range": "± 36203",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14781988,
            "range": "± 34366",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11352480,
            "range": "± 79220",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 15156721,
            "range": "± 46107",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 17084486,
            "range": "± 68972",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7824011,
            "range": "± 76908",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 8931351,
            "range": "± 50598",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10121898,
            "range": "± 28673",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4037621,
            "range": "± 19855",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5449890,
            "range": "± 41129",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6390347,
            "range": "± 31858",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9059706,
            "range": "± 39246",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11773618,
            "range": "± 47313",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 12903200,
            "range": "± 19518",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6830579,
            "range": "± 28662",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9189309,
            "range": "± 42579",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10761738,
            "range": "± 27417",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3815029,
            "range": "± 10372",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5877437,
            "range": "± 40950",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7289952,
            "range": "± 39798",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3987455,
            "range": "± 28854",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6419419,
            "range": "± 25055",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8099946,
            "range": "± 49477",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7953206,
            "range": "± 33451",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 10908761,
            "range": "± 68780",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12740723,
            "range": "± 43485",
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
          "id": "145b64ff6cbdb9a5f7a1a3c7b897160829f876a1",
          "message": "fix(plugin): preserve CLAP parameters and state across activation and reload (#497)\n\nfix(plugin): preserve host parameters on activation and restore CLAP state consistently",
          "timestamp": "2026-12-21T16:23:12-05:00",
          "tree_id": "e023c8775265f351eefbe04984e54d77ba5b58af",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/145b64ff6cbdb9a5f7a1a3c7b897160829f876a1"
        },
        "date": 1797888775500,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3124496,
            "range": "± 27021",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4446906,
            "range": "± 163293",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 5417182,
            "range": "± 86537",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2614299,
            "range": "± 14134",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2655697,
            "range": "± 17920",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2683066,
            "range": "± 155205",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 8696949,
            "range": "± 40907",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 11205770,
            "range": "± 59244",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 12909810,
            "range": "± 83969",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 9764056,
            "range": "± 49004",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 12938399,
            "range": "± 65741",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 14638308,
            "range": "± 72594",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6782890,
            "range": "± 37003",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 8713272,
            "range": "± 63396",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 9882219,
            "range": "± 50071",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3768615,
            "range": "± 16057",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5053775,
            "range": "± 73607",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 5916474,
            "range": "± 34688",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7971817,
            "range": "± 34538",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 10304251,
            "range": "± 30475",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 11382129,
            "range": "± 57161",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5992110,
            "range": "± 318443",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 8094399,
            "range": "± 45766",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 9550554,
            "range": "± 56190",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3365286,
            "range": "± 26965",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5192835,
            "range": "± 49238",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6510370,
            "range": "± 48519",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3481657,
            "range": "± 17161",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 5669582,
            "range": "± 75025",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 7176742,
            "range": "± 134125",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7032977,
            "range": "± 30002",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 9662177,
            "range": "± 71791",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 11232065,
            "range": "± 124319",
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
          "id": "b55802527b8c7d99adfc92f975f444067322e8d3",
          "message": "ci(release): package Linux x86_64 plugins and publish them to Gumroad (#494)",
          "timestamp": "2026-12-21T21:59:55Z",
          "tree_id": "402509715f5f9ccc9cd99abd4f3c98ad85fa5469",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/b55802527b8c7d99adfc92f975f444067322e8d3"
        },
        "date": 1797890997231,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2292028,
            "range": "± 31986",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3265346,
            "range": "± 18728",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3941604,
            "range": "± 9126",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1928786,
            "range": "± 4401",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1949644,
            "range": "± 3049",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1967318,
            "range": "± 2994",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6319373,
            "range": "± 15640",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8100389,
            "range": "± 21177",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9308879,
            "range": "± 16302",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7122812,
            "range": "± 15137",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9372670,
            "range": "± 24489",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10585145,
            "range": "± 22534",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4930213,
            "range": "± 14005",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6273067,
            "range": "± 12148",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7098561,
            "range": "± 16567",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2752874,
            "range": "± 2539",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3651184,
            "range": "± 4035",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4259123,
            "range": "± 4593",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5890644,
            "range": "± 22951",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7552590,
            "range": "± 8299",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8294864,
            "range": "± 14959",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4385631,
            "range": "± 20119",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5886554,
            "range": "± 20827",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6951592,
            "range": "± 24593",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2382728,
            "range": "± 10110",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3702533,
            "range": "± 14335",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4643990,
            "range": "± 14060",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2585701,
            "range": "± 4815",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4160627,
            "range": "± 4133",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5258247,
            "range": "± 15402",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5170919,
            "range": "± 14092",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7036777,
            "range": "± 25607",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8157320,
            "range": "± 35705",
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
          "id": "b71cfbde176aaba3a028c68a9de322be7f4042a1",
          "message": "chore(release): v0.12.0 (#498)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-21T22:11:44Z",
          "tree_id": "ef2444dff1553f8ee96ee7c330b18596206d34f6",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/b71cfbde176aaba3a028c68a9de322be7f4042a1"
        },
        "date": 1797891666728,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2979780,
            "range": "± 31163",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4137558,
            "range": "± 165780",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4849770,
            "range": "± 21762",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2562623,
            "range": "± 28651",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2558273,
            "range": "± 30583",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2575144,
            "range": "± 182133",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7750631,
            "range": "± 57791",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9528960,
            "range": "± 37370",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10825042,
            "range": "± 38446",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8694017,
            "range": "± 47679",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11241767,
            "range": "± 183614",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12600519,
            "range": "± 56186",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6022513,
            "range": "± 18499",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7463524,
            "range": "± 259036",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8310692,
            "range": "± 33325",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2954389,
            "range": "± 35983",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3998744,
            "range": "± 45236",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4715908,
            "range": "± 23517",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6967196,
            "range": "± 11031",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8920380,
            "range": "± 18630",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9769408,
            "range": "± 248151",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5207884,
            "range": "± 21065",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6823719,
            "range": "± 81516",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8029894,
            "range": "± 33208",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2650806,
            "range": "± 24545",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4061638,
            "range": "± 11605",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5067738,
            "range": "± 74371",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2833260,
            "range": "± 13261",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4602240,
            "range": "± 25892",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5915650,
            "range": "± 25837",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6053514,
            "range": "± 68963",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8228130,
            "range": "± 27636",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9599578,
            "range": "± 125050",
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
          "id": "6a3000b8571572ab581d5a3f498c68e9a613a328",
          "message": "fix(release): use PowerShell 7 for WebView2 installer verification (#499)",
          "timestamp": "2026-12-22T01:54:28Z",
          "tree_id": "c3b0741f9b9811f65de69abdea03a9baf88c1205",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/6a3000b8571572ab581d5a3f498c68e9a613a328"
        },
        "date": 1797905065276,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2288996,
            "range": "± 11117",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3265085,
            "range": "± 13510",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3940278,
            "range": "± 7017",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1927054,
            "range": "± 7309",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 1948591,
            "range": "± 3812",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 1966650,
            "range": "± 5811",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6306860,
            "range": "± 10164",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 8096574,
            "range": "± 8884",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9313444,
            "range": "± 17814",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7111805,
            "range": "± 18096",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9383652,
            "range": "± 30150",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10598881,
            "range": "± 26159",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4940420,
            "range": "± 21204",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6269718,
            "range": "± 13320",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 7096998,
            "range": "± 21538",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2752194,
            "range": "± 3907",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3664914,
            "range": "± 19827",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4269903,
            "range": "± 20802",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 5905451,
            "range": "± 31333",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7567188,
            "range": "± 17680",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8305618,
            "range": "± 18508",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 4394176,
            "range": "± 13484",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5901380,
            "range": "± 23252",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6967929,
            "range": "± 24492",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2387811,
            "range": "± 7109",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3705599,
            "range": "± 10736",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4648936,
            "range": "± 22470",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2592925,
            "range": "± 3084",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4172011,
            "range": "± 9045",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5262578,
            "range": "± 7957",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 5170139,
            "range": "± 18146",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 7043273,
            "range": "± 27030",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 8164774,
            "range": "± 27423",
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
          "id": "2d13bfaa8966d9e9d1f65a768a1069ad9f399226",
          "message": "chore(release): v0.12.1 (#500)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-22T02:14:42Z",
          "tree_id": "bad2df6542c3330b6b4888698288bac3717cf770",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/2d13bfaa8966d9e9d1f65a768a1069ad9f399226"
        },
        "date": 1797906246170,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2991371,
            "range": "± 45240",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4139624,
            "range": "± 33753",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4876986,
            "range": "± 42433",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2552444,
            "range": "± 73509",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2565591,
            "range": "± 14283",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2570868,
            "range": "± 14199",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7711509,
            "range": "± 67024",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9576616,
            "range": "± 49517",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10949106,
            "range": "± 212463",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8752728,
            "range": "± 41939",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11217965,
            "range": "± 44516",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12622332,
            "range": "± 56682",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6085325,
            "range": "± 49720",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7535435,
            "range": "± 31948",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8442102,
            "range": "± 57022",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2970309,
            "range": "± 17258",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4045504,
            "range": "± 40795",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4760879,
            "range": "± 29459",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6999362,
            "range": "± 154530",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8934798,
            "range": "± 37004",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9859496,
            "range": "± 44340",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5278279,
            "range": "± 32486",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6903659,
            "range": "± 168078",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8134529,
            "range": "± 54615",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2685735,
            "range": "± 11830",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4119838,
            "range": "± 24112",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5115692,
            "range": "± 58228",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2841664,
            "range": "± 11391",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4613610,
            "range": "± 31707",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5922072,
            "range": "± 23150",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6070659,
            "range": "± 53472",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8248053,
            "range": "± 28934",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9617554,
            "range": "± 30618",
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
          "id": "22f7b32a94938f457adc4bf5b257c4e95e4250c7",
          "message": "build(plugin): upgrade Cosmo to Truce 7.0.2 (#488)\n\n* build(plugin): upgrade Cosmo and its packaging CLI to Truce 7.0.2\n\n* fix(plugin): retain native symbols to avoid misaligned AUv2 binaries on macOS\n\n* fix(ci): align Truce 7 pins and replace stale packaging binaries",
          "timestamp": "2026-12-22T11:20:22-05:00",
          "tree_id": "2582805380dec102a583adc819376d1769b9eb67",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/22f7b32a94938f457adc4bf5b257c4e95e4250c7"
        },
        "date": 1797956982899,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3862708,
            "range": "± 35777",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5426508,
            "range": "± 95468",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6464279,
            "range": "± 85300",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3271534,
            "range": "± 45067",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3284866,
            "range": "± 20393",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3305603,
            "range": "± 17510",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9917657,
            "range": "± 61549",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12688113,
            "range": "± 61693",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14551463,
            "range": "± 56857",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11248778,
            "range": "± 47008",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14860149,
            "range": "± 66206",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16728768,
            "range": "± 176594",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 8012491,
            "range": "± 92961",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9981104,
            "range": "± 43622",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10229328,
            "range": "± 69524",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4072276,
            "range": "± 34739",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5489022,
            "range": "± 31104",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6423231,
            "range": "± 35138",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9205058,
            "range": "± 46705",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11968423,
            "range": "± 103065",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13088944,
            "range": "± 73868",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6899575,
            "range": "± 45079",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9272424,
            "range": "± 44664",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10876690,
            "range": "± 158043",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3819969,
            "range": "± 20834",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5929281,
            "range": "± 64843",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7336973,
            "range": "± 40676",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4026797,
            "range": "± 44270",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6470818,
            "range": "± 26182",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8149308,
            "range": "± 38787",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8077320,
            "range": "± 65574",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11077791,
            "range": "± 53365",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12879780,
            "range": "± 69478",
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
          "id": "a233703c439281fe9fee1be9dba28d428f748673",
          "message": "chore(release): v0.13.0 (#501)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-22T17:20:50Z",
          "tree_id": "7f4003155d40e8823c47f6af312be6c8ee6b6854",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/a233703c439281fe9fee1be9dba28d428f748673"
        },
        "date": 1797960597374,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3851354,
            "range": "± 60694",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5362649,
            "range": "± 106365",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6311630,
            "range": "± 69668",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3292899,
            "range": "± 45411",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3314825,
            "range": "± 141464",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3313142,
            "range": "± 22289",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 9918723,
            "range": "± 101834",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12380076,
            "range": "± 44841",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14286077,
            "range": "± 138647",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11646614,
            "range": "± 299469",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14519316,
            "range": "± 50937",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16339388,
            "range": "± 149817",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 7863083,
            "range": "± 77143",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9731181,
            "range": "± 141818",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 9629084,
            "range": "± 181259",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3804646,
            "range": "± 22600",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5159675,
            "range": "± 29342",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6153497,
            "range": "± 56040",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9120618,
            "range": "± 35787",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11595433,
            "range": "± 223336",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 12688771,
            "range": "± 58415",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6763922,
            "range": "± 46050",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 8861008,
            "range": "± 132027",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10434615,
            "range": "± 461230",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3460743,
            "range": "± 44479",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5307643,
            "range": "± 36511",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 6598719,
            "range": "± 65368",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 3790261,
            "range": "± 38315",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6069493,
            "range": "± 49255",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 7801171,
            "range": "± 45735",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 7947576,
            "range": "± 237271",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 10677242,
            "range": "± 236503",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12434279,
            "range": "± 27259",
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
          "id": "2a6354b96cbf9c45c6b4e7d6d6a03943523fd87a",
          "message": "feat(editor): redesign Phase Lines and add per-slot base wave locks (#502)\n\n* feat(editor): redesign Phase Lines and add per-slot base wave locks\n\n* test(webview): match Wave and DCW labels in Phase Lines E2E tests\n\n* fix(editor): clear base wave locks when switching presets",
          "timestamp": "2026-12-22T23:24:55Z",
          "tree_id": "7106488cec96aeca18f3e221196fa94e328bf2e4",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/2a6354b96cbf9c45c6b4e7d6d6a03943523fd87a"
        },
        "date": 1797982451653,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3873203,
            "range": "± 40117",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5398179,
            "range": "± 80472",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6447047,
            "range": "± 37213",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3269752,
            "range": "± 33837",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3317488,
            "range": "± 26922",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3340341,
            "range": "± 16342",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 10005060,
            "range": "± 113842",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 12760634,
            "range": "± 55099",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14636542,
            "range": "± 108088",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11219647,
            "range": "± 65748",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 14893462,
            "range": "± 64684",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 16832590,
            "range": "± 74384",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 8086764,
            "range": "± 114259",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 10171255,
            "range": "± 59077",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10443627,
            "range": "± 56233",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4291476,
            "range": "± 49289",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5613175,
            "range": "± 90145",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6529420,
            "range": "± 129554",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9229834,
            "range": "± 92710",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 11933418,
            "range": "± 186212",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13034882,
            "range": "± 128234",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 6920220,
            "range": "± 52345",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9317580,
            "range": "± 56047",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 10903404,
            "range": "± 54725",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3919560,
            "range": "± 35751",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 5966348,
            "range": "± 22733",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7376112,
            "range": "± 65643",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4052830,
            "range": "± 14874",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6501914,
            "range": "± 58469",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8172256,
            "range": "± 42265",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8090612,
            "range": "± 49066",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11075874,
            "range": "± 137129",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 12857890,
            "range": "± 96583",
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
          "id": "a9f37f1fa425d7d277f1cca76a46d5d4436580fd",
          "message": "feat(simple): open the envelope editor from the curve and show only active steps (#504)\n\n* feat(simple): edit envelopes directly from previews with active step controls\n\n* feat(simple): show envelope presets in a grid and pair Level with Rate",
          "timestamp": "2026-12-22T19:41:47-05:00",
          "tree_id": "88a91d7d46b7e52cf7815ec274204c3e025ad63c",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/a9f37f1fa425d7d277f1cca76a46d5d4436580fd"
        },
        "date": 1797987069218,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2956501,
            "range": "± 18347",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4083582,
            "range": "± 88579",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4811519,
            "range": "± 16162",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2542040,
            "range": "± 11722",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2543900,
            "range": "± 8771",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2550102,
            "range": "± 18265",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7642064,
            "range": "± 63116",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9512659,
            "range": "± 43967",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10762600,
            "range": "± 40441",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8714376,
            "range": "± 29007",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11247210,
            "range": "± 33946",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12649067,
            "range": "± 598431",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6007491,
            "range": "± 20541",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7435280,
            "range": "± 23883",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8291921,
            "range": "± 27952",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2948224,
            "range": "± 17566",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3996720,
            "range": "± 16870",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4722780,
            "range": "± 91332",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6990922,
            "range": "± 28291",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8965901,
            "range": "± 29950",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9838218,
            "range": "± 32146",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5191616,
            "range": "± 39830",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6796286,
            "range": "± 21281",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8005438,
            "range": "± 27531",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2639110,
            "range": "± 7591",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4051305,
            "range": "± 8093",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5047352,
            "range": "± 27270",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2827501,
            "range": "± 7216",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4582699,
            "range": "± 57913",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5897520,
            "range": "± 39092",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6060443,
            "range": "± 13330",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8188089,
            "range": "± 17831",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9529567,
            "range": "± 25860",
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
          "id": "307eb47c010633a137bf35153b2a5b46154d793b",
          "message": "chore(release): v0.14.0 (#506)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-12-23T01:06:27Z",
          "tree_id": "e06d39d63814c788a0f972a3c9037baa93b91266",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/307eb47c010633a137bf35153b2a5b46154d793b"
        },
        "date": 1797988559528,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3016117,
            "range": "± 25636",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4142436,
            "range": "± 28001",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4871534,
            "range": "± 21625",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2604324,
            "range": "± 11856",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2607576,
            "range": "± 30676",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2609319,
            "range": "± 11409",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7699480,
            "range": "± 46351",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9547383,
            "range": "± 41151",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10884869,
            "range": "± 121539",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8707480,
            "range": "± 35930",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11275755,
            "range": "± 58147",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12638957,
            "range": "± 96620",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6088787,
            "range": "± 41113",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7499930,
            "range": "± 31961",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8397960,
            "range": "± 57915",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3025183,
            "range": "± 15767",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4076839,
            "range": "± 18175",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4787642,
            "range": "± 25023",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6965535,
            "range": "± 36858",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8912890,
            "range": "± 40425",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9798087,
            "range": "± 35939",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5253046,
            "range": "± 31877",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6868017,
            "range": "± 31591",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8072196,
            "range": "± 43355",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2720320,
            "range": "± 52782",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4130835,
            "range": "± 25982",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5122203,
            "range": "± 45227",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2920511,
            "range": "± 31360",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4685661,
            "range": "± 18857",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5996788,
            "range": "± 34245",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6128594,
            "range": "± 33056",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8250478,
            "range": "± 58624",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9607026,
            "range": "± 32808",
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
          "id": "24524f88eeb903fab78dc5bcbf37c36673737bfb",
          "message": "fix(engine): crossfade stolen voices while preserving oldest-first allocation (#508)\n\n* fix(engine): crossfade stolen voices without changing oldest-first allocation\n\n* perf(engine): include scheduled crossfade frames in voice workload",
          "timestamp": "2026-12-23T10:39:53-05:00",
          "tree_id": "f8e82ebb0fd0bdf413f6ea9a79dce229a2a25240",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/24524f88eeb903fab78dc5bcbf37c36673737bfb"
        },
        "date": 1798040981027,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 2366620,
            "range": "± 89815",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 3274461,
            "range": "± 61772",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 3904006,
            "range": "± 74912",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 1957188,
            "range": "± 35819",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2005943,
            "range": "± 40972",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2018098,
            "range": "± 22370",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 6258281,
            "range": "± 151710",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 7845226,
            "range": "± 196305",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 9161562,
            "range": "± 153825",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 7468262,
            "range": "± 114319",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 9636552,
            "range": "± 108047",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 10845024,
            "range": "± 196458",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 4779022,
            "range": "± 70933",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 6106352,
            "range": "± 384844",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 6913452,
            "range": "± 92193",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2399152,
            "range": "± 59680",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 3234620,
            "range": "± 130819",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 3814640,
            "range": "± 88248",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6719474,
            "range": "± 91620",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 7880554,
            "range": "± 86885",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 8269919,
            "range": "± 167425",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 3922947,
            "range": "± 58393",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 5433290,
            "range": "± 128006",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 6497705,
            "range": "± 136853",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2138049,
            "range": "± 49227",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 3475043,
            "range": "± 45588",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 4317452,
            "range": "± 214440",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2205900,
            "range": "± 54318",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 3699448,
            "range": "± 60640",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 4753354,
            "range": "± 98284",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 4582338,
            "range": "± 80907",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 6393431,
            "range": "± 99187",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 7407150,
            "range": "± 159672",
            "unit": "ns/iter"
          }
        ]
      }
    ]
  }
}