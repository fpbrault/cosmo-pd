window.BENCHMARK_DATA = {
  "lastUpdate": 1797776686600,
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
          "id": "788f375375c468f1277a563fe5861672ac165802",
          "message": "feat(ui): unify voice controls and settings and retire vintage DAC (#391)\n\n* feat(ui): unify voice controls and settings and retire vintage DAC\n\n* fix(i18n): restore settings translation and localize voice controls\n\n* lint pass\n\n* lint",
          "timestamp": "2026-12-17T19:37:42-05:00",
          "tree_id": "bed0a3a46f35b91b5090359f267afad590174d31",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/788f375375c468f1277a563fe5861672ac165802"
        },
        "date": 1797554818583,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3049315,
            "range": "± 22324",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4103294,
            "range": "± 53858",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4787494,
            "range": "± 90676",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2683206,
            "range": "± 12152",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2677130,
            "range": "± 7706",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2679529,
            "range": "± 30607",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7747450,
            "range": "± 88931",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9702593,
            "range": "± 90851",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10916292,
            "range": "± 91515",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8875225,
            "range": "± 156114",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11422789,
            "range": "± 145199",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12743117,
            "range": "± 151020",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6132471,
            "range": "± 92741",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7522386,
            "range": "± 104163",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8325851,
            "range": "± 101551",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3010785,
            "range": "± 13379",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4003392,
            "range": "± 32399",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4678609,
            "range": "± 32131",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7026199,
            "range": "± 95582",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8952663,
            "range": "± 94674",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9805394,
            "range": "± 100371",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5213021,
            "range": "± 92299",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6906123,
            "range": "± 96845",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 8019752,
            "range": "± 97776",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2715320,
            "range": "± 18605",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4127636,
            "range": "± 25264",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5066684,
            "range": "± 36431",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2875825,
            "range": "± 13674",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4621952,
            "range": "± 72712",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5912526,
            "range": "± 36711",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6158852,
            "range": "± 87388",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8292517,
            "range": "± 87740",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9594256,
            "range": "± 97900",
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
          "id": "5ae87ea2bc3b59d904ee36cc11dadb0fcf574fcb",
          "message": "feat(keyboard): add CZ-style wheels and inline octave controls (#463)\n\n* feat(keyboard): add CZ-style wheels and inline octave controls\n\n* feat(keyboard): widen wheel targets and collapse octave controls into a side tab\n\n* fix(keyboard): start with octave controls collapsed",
          "timestamp": "2026-12-17T20:11:20-05:00",
          "tree_id": "fb2a90bbcbd7ba6ac352b16a398846c78540be91",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/5ae87ea2bc3b59d904ee36cc11dadb0fcf574fcb"
        },
        "date": 1797556839616,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3054009,
            "range": "± 63906",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4099448,
            "range": "± 16505",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4781538,
            "range": "± 31944",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2677312,
            "range": "± 22089",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2687640,
            "range": "± 27102",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2688137,
            "range": "± 28833",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7711506,
            "range": "± 259415",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9643130,
            "range": "± 43012",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 10916187,
            "range": "± 154329",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8789759,
            "range": "± 30985",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11419602,
            "range": "± 234429",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12682123,
            "range": "± 35158",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6046938,
            "range": "± 91689",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7448412,
            "range": "± 36517",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8264758,
            "range": "± 58793",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 2996202,
            "range": "± 17574",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4046321,
            "range": "± 35358",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4722025,
            "range": "± 56217",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 7030008,
            "range": "± 35997",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8994267,
            "range": "± 94515",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9854532,
            "range": "± 24613",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5167923,
            "range": "± 29805",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6873542,
            "range": "± 24736",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7974331,
            "range": "± 68914",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2677233,
            "range": "± 25146",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4094079,
            "range": "± 21818",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5049274,
            "range": "± 24275",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2883088,
            "range": "± 38738",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4602297,
            "range": "± 21338",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5895188,
            "range": "± 27598",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6098653,
            "range": "± 90744",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8273710,
            "range": "± 34112",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9583995,
            "range": "± 124079",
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
          "id": "ec9e7b9a956adba76dc0f6bcfdadcb849a01018c",
          "message": "fix(fx): use dedicated reorder grips, show resize handles and correct depth percentages (#464)\n\n* fix(fx): hide Simple slot popovers and scale depth readouts to 100%\n\n* fix(fx): limit Simple knob hits to the dial and highlight draggable space\n\n* fix(fx): restrict Simple effect reordering to a dedicated center handle\n\n* fix(ui): keep resize grips visible and restrict FX movement to handles",
          "timestamp": "2026-12-17T21:41:18-05:00",
          "tree_id": "6f8ab0728d94be68b38303326ea91f449b8a8a7f",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/ec9e7b9a956adba76dc0f6bcfdadcb849a01018c"
        },
        "date": 1797562245244,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3883165,
            "range": "± 89278",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 5496280,
            "range": "± 100136",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 6421591,
            "range": "± 69348",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 3310976,
            "range": "± 56710",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 3299394,
            "range": "± 23805",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 3305690,
            "range": "± 23487",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 10345238,
            "range": "± 47049",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 13050183,
            "range": "± 44050",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 14842547,
            "range": "± 139055",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 11676536,
            "range": "± 49352",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 15232472,
            "range": "± 43541",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 17127478,
            "range": "± 162231",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 8036538,
            "range": "± 51090",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 9210316,
            "range": "± 50209",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 10371343,
            "range": "± 42444",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 4199315,
            "range": "± 57464",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 5666149,
            "range": "± 33311",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 6632508,
            "range": "± 41039",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 9584572,
            "range": "± 31046",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 12316830,
            "range": "± 115405",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 13487882,
            "range": "± 97862",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 7115686,
            "range": "± 47275",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 9487746,
            "range": "± 44268",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 11045016,
            "range": "± 52504",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 3896377,
            "range": "± 21255",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 6019129,
            "range": "± 38816",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 7436041,
            "range": "± 53444",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 4107646,
            "range": "± 44120",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 6611439,
            "range": "± 49919",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 8283343,
            "range": "± 33235",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 8443594,
            "range": "± 59440",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 11343019,
            "range": "± 54876",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 13081966,
            "range": "± 51683",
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
          "id": "60152c3d973dc2291fc894680f61552587af2408",
          "message": "fix(fx): start reordering immediately on grip press (#466)",
          "timestamp": "2026-12-18T03:39:06Z",
          "tree_id": "1f7970d25c83d0daac307e1793df12393f2efb96",
          "url": "https://github.com/fpbrault/cosmo-pd/commit/60152c3d973dc2291fc894680f61552587af2408"
        },
        "date": 1797565721099,
        "tool": "cargo",
        "benches": [
          {
            "name": "default_3_voices",
            "value": 3043179,
            "range": "± 28110",
            "unit": "ns/iter"
          },
          {
            "name": "default_6_voices",
            "value": 4106279,
            "range": "± 26975",
            "unit": "ns/iter"
          },
          {
            "name": "default_8_voices",
            "value": 4758375,
            "range": "± 38632",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_3_voices",
            "value": 2680863,
            "range": "± 9979",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_6_voices",
            "value": 2692444,
            "range": "± 14912",
            "unit": "ns/iter"
          },
          {
            "name": "fun_bass_like_8_voices",
            "value": 2691297,
            "range": "± 9011",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_3_voices",
            "value": 7788472,
            "range": "± 80179",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_6_voices",
            "value": 9714135,
            "range": "± 53469",
            "unit": "ns/iter"
          },
          {
            "name": "chants_like_8_voices",
            "value": 11008503,
            "range": "± 159987",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_3_voices",
            "value": 8781842,
            "range": "± 31647",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_6_voices",
            "value": 11305739,
            "range": "± 97604",
            "unit": "ns/iter"
          },
          {
            "name": "chops_like_v2_8_voices",
            "value": 12688702,
            "range": "± 43647",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_3_voices",
            "value": 6045077,
            "range": "± 29788",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_6_voices",
            "value": 7454439,
            "range": "± 42542",
            "unit": "ns/iter"
          },
          {
            "name": "mod_heavy_8_voices",
            "value": 8245921,
            "range": "± 80355",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_3_voices",
            "value": 3011408,
            "range": "± 13941",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_6_voices",
            "value": 4021945,
            "range": "± 23398",
            "unit": "ns/iter"
          },
          {
            "name": "fx_heavy_8_voices",
            "value": 4700066,
            "range": "± 50499",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_3_voices",
            "value": 6952814,
            "range": "± 48323",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_6_voices",
            "value": 8870544,
            "range": "± 38220",
            "unit": "ns/iter"
          },
          {
            "name": "worst_poly_v2_8_voices",
            "value": 9724396,
            "range": "± 30723",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_3_voices",
            "value": 5147151,
            "range": "± 22626",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_6_voices",
            "value": 6819216,
            "range": "± 48569",
            "unit": "ns/iter"
          },
          {
            "name": "opt_sine_lfo_heavy_8_voices",
            "value": 7929478,
            "range": "± 58673",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_3_voices",
            "value": 2683203,
            "range": "± 18718",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_6_voices",
            "value": 4093978,
            "range": "± 23643",
            "unit": "ns/iter"
          },
          {
            "name": "opt_param_interp_light_8_voices",
            "value": 5030604,
            "range": "± 18988",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_3_voices",
            "value": 2873550,
            "range": "± 13620",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_6_voices",
            "value": 4580885,
            "range": "± 16036",
            "unit": "ns/iter"
          },
          {
            "name": "opt_render_vectorization_8_voices",
            "value": 5851211,
            "range": "± 71571",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_3_voices",
            "value": 6073181,
            "range": "± 39832",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_6_voices",
            "value": 8218243,
            "range": "± 27103",
            "unit": "ns/iter"
          },
          {
            "name": "opt_all_combined_v2_8_voices",
            "value": 9515077,
            "range": "± 15360",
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
      }
    ]
  }
}