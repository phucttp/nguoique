// Sinh bằng python -I tools/film/filmgen.py --browser-blocks
const FILM_BLOCKS = {
  "combo3": [
    {
      "by": "a",
      "do": "jab",
      "hit": "block",
      "strength": "light",
      "after": "free"
    },
    {
      "by": "a",
      "do": "cross",
      "hit": "block",
      "strength": "medium"
    },
    {
      "by": "a",
      "do": "hook",
      "hit": "slip",
      "strength": "heavy"
    }
  ],
  "counter": [
    {
      "by": "a",
      "do": "hook",
      "hit": "body",
      "strength": "medium"
    },
    {
      "by": "a",
      "do": "roundKick",
      "hit": "highBlock",
      "strength": "heavy"
    }
  ],
  "lowhigh": [
    {
      "by": "a",
      "do": "lowKick",
      "hit": "jump",
      "strength": "medium",
      "after": "free"
    },
    {
      "by": "a",
      "do": "spinHeelKick",
      "hit": "crossBlock",
      "strength": "heavy"
    }
  ],
  "swap": [
    {
      "by": "a",
      "do": "crossOver",
      "after": "free"
    }
  ],
  "knock_rush": [
    {
      "by": "a",
      "do": "sideKick",
      "hit": "chest",
      "strength": "heavy",
      "react": "airKnockback",
      "after": "free"
    },
    {
      "by": "b",
      "do": "airDash",
      "after": "up",
      "cam": "wide",
      "camFor": 0.5,
      "maxWait": 4
    },
    {
      "by": "a",
      "do": "airDash",
      "with": true
    },
    {
      "by": "b",
      "do": "flyingKnee",
      "hit": "crossBlock",
      "strength": "heavy",
      "after": "near",
      "near": 280
    }
  ],
  "air_clash": [
    {
      "by": "b",
      "do": "tornadoKick",
      "hit": "chest",
      "strength": "heavy",
      "react": "airKnockback",
      "after": "free"
    },
    {
      "by": "a",
      "do": "flyingKnee",
      "hit": "chest",
      "strength": "heavy",
      "react": "airKnockback",
      "with": true
    }
  ],
  "dash_in": [
    {
      "by": "a",
      "do": "airDash",
      "after": "up",
      "maxWait": 4
    },
    {
      "by": "a",
      "do": "flyingKnee",
      "hit": "chest",
      "strength": "heavy",
      "after": "near",
      "near": 260
    }
  ]
};
