// Each companion follows up on the visitor's last concrete question when offline.
const conversations=[
  [/\b(choos\w*|decid\w*|decision|torn|tradeoff|prioriti\w*)\b/i,
   ['Try the cheaper reversible option first. What would success look like?',
    'Which difference between these options could actually change your decision?',
    'Imagine each choice on an ordinary Tuesday. Which life fits?'],
   ['Set a stopping rule before you begin the experiment.',
    'Write down what evidence would change your mind.',
    'Which choice still feels right after the first excitement passes?']],
  [/\b(stuck|block\w*|overwhelm\w*|burnout|exhaust\w*)\b/i,
   ['Choose one task small enough to finish before your next break.',
    'When did the effort start costing more than it gave back?',
    'Which obligation could loosen enough to let you breathe?'],
   ['Set aside one obligation today. See what attention returns.',
    'Compare a draining day with a restorative one. What changed?',
    'Who could carry a little of this with you?']],
  [/\b(team|collaborat\w*|conflict|disagree\w*|argument|partner)\b/i,
   ['Ask each person to name one outcome they both need.',
    'Which part is a disagreement about facts, and which about values?',
    'What could each person protect without asking the other to disappear?'],
   ['Try one shared experiment, then agree when to revisit it.',
    'What would the other person say you misunderstood?',
    'Could one honest question make this conversation softer?']],
  [/\b(melod\w*|song\w*|album|chorus|piano|rhythm|music)\b/i,
   ['Record two versions of the same phrase. Change only the rhythm.',
    'Which phrase would someone remember after hearing the piece once?',
    'Where would one beat of silence change the feeling?'],
   ['Play both versions tomorrow without looking at their names.',
    'Ask one listener to hum the part that stayed.',
    'Which note makes the next silence feel necessary?']],
  [/\b(build|design|prototype|business|launch|product|startup)\b/i,
   ['Show one possible user the smallest working version today.',
    'What does someone do today when your idea is unavailable?',
    'Whose ordinary day would become easier if this existed?'],
   ['Watch them try it before explaining how it works.',
    'What did they actually use, skip, or misunderstand?',
    'What could you remove and still keep your original intention?']]
];
export function createGuidePractice(){
  const previous=new Map();
  return (text,index)=>{
    if(index===3){
      if(/sleeping phoenix|2027|human design/i.test(text))
        return 'The Sleeping Phoenix invites reflection on presence, power, intimacy, and spirit.\nSay “my reading” to explore those themes through your chart.';
      return null;
    }
    const direct=conversations.find(([pattern])=>pattern.test(text));
    const follow=/^(?:why|how(?: so)?|tell me more|give me an example|what next|go on|then what|continue)\s*[?.!]*$/i.test(text.trim());
    const topic=direct||(follow?previous.get(index):null);
    if(!topic){previous.delete(index);return null;}
    previous.set(index,topic);
    return topic[follow?2:1][index];
  };
}
