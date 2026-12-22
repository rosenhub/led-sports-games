/*! Soccer
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {soccer,soccerInput,soccerAdvance,soccerPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Soccer',make:soccer,input:soccerInput,advance:soccerAdvance,prompt:soccerPrompt,draw,
  goal:"Get past five defenders and beat the keeper.",a:"Shoot",b:"Pass",how:"Move with the arrows. On defense, step into the ball to tackle. A switches players."})
