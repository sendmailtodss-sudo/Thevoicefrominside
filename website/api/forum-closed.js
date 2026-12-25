module.exports=function forumClosed(_req,res){res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex');res.status(404).json({ok:false,error:'not_found'});};
