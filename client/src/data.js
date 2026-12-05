export const donors=[
{id:1,name:'Ananya Reddy',group:'O+',distance:'1.2 km',area:'Danavaipeta',last:'4 months ago',available:true,initials:'AR',color:'rose'},
{id:2,name:'Kiran Kumar',group:'B+',distance:'2.4 km',area:'Nehru Nagar',last:'6 months ago',available:true,initials:'KK',color:'blue'},
{id:3,name:'Meghana Rao',group:'A+',distance:'3.1 km',area:'Tilak Road',last:'5 months ago',available:true,initials:'MR',color:'violet'},
{id:4,name:'Sai Charan',group:'O-',distance:'4.8 km',area:'Morampudi',last:'8 months ago',available:false,initials:'SC',color:'amber'}];
export const facilities=[
{id:1,name:'Government General Hospital',type:'Hospital blood bank',area:'Government Hospital Road',distance:'1.8 km',groups:['A+','B+','O+','AB+'],verified:true,open:'Open 24 hours'},
{id:2,name:'Red Cross Blood Centre',type:'Blood bank',area:'Prakash Nagar',distance:'3.2 km',groups:['O+','O-','B+'],verified:true,open:'Open until 8:00 PM'},
{id:3,name:'City Care Multispeciality',type:'Hospital',area:'Jampeta',distance:'4.6 km',groups:['A+','AB+'],verified:false,open:'Open 24 hours'}];
export const requests=[{id:'LL-2048',patient:'Urgent O+ request',group:'O+',units:2,area:'Danavaipeta',time:'12 min ago',status:'Finding donors',urgency:'Critical'},{id:'LL-2042',patient:'B+ request',group:'B+',units:1,area:'Nehru Nagar',time:'1 hr ago',status:'Donor found',urgency:'High'},{id:'LL-2038',patient:'A+ request',group:'A+',units:2,area:'Jampeta',time:'3 hrs ago',status:'Completed',urgency:'Normal'}];