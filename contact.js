// On GitHub project Pages, link to the public repository's issue tracker.
const host=location.hostname;
const repo=location.pathname.split('/').filter(Boolean)[0];
if(host.endsWith('.github.io') && repo){
  const owner=host.slice(0,-'.github.io'.length);
  document.querySelectorAll('[data-contact]').forEach(a=>{a.href='https://github.com/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo)+'/issues';});
}
