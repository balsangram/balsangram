import {readFile,writeFile,mkdir} from 'node:fs/promises';
const c=JSON.parse(await readFile('profile/config.json','utf8'));
if(!process.env.GITHUB_TOKEN){console.log('No GITHUB_TOKEN; keeping existing data or sample mode.');process.exit(0)}
const query=`query($login:String!){user(login:$login){followers{totalCount} repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:100){edges{size node{name}}}} pageInfo{hasNextPage}} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:c.username}})});
const j=await r.json();if(!r.ok||j.errors||!j.data?.user)throw Error(JSON.stringify(j.errors??r.status));
const u=j.data.user, repos=u.repositories.nodes, cc=u.contributionsCollection;
const langs={};for(const repo of repos)for(const e of repo.languages.edges)langs[e.node.name]=(langs[e.node.name]??0)+e.size;
const days=cc.contributionCalendar.weeks.flatMap(w=>w.contributionDays).sort((a,b)=>a.date.localeCompare(b.date));
let run=0,best=0,start='',bestStart='',bestEnd='';for(const d of days){if(d.contributionCount){if(!run)start=d.date;run++;if(run>best){best=run;bestStart=start;bestEnd=d.date}}else run=0}
let current=0;let end=days.length-1;if(days[end]?.contributionCount===0)end--;while(end>=0&&days[end].contributionCount){current++;end--}
const data={fetchedAt:new Date().toISOString().slice(0,10),commits:cc.totalCommitContributions,prs:cc.totalPullRequestContributions,issues:cc.totalIssueContributions,stars:repos.reduce((s,r)=>s+r.stargazerCount,0),repos:u.repositories.totalCount,followers:u.followers.totalCount,languages:langs,languageScope:'First 100 public non-fork repositories',starsScope:'First 100 public non-fork repositories',calendar:cc.contributionCalendar,currentStreak:current,longestStreak:best,bestStart,bestEnd};
await mkdir('profile/data',{recursive:true});await writeFile('profile/data/github.json',JSON.stringify(data,null,2));console.log('GitHub data fetched.');
