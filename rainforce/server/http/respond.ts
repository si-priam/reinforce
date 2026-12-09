// JSON response helpers — verbatim semantics from the 1.2.2 server.
export const json = (data:any,status=200,headers:Record<string,string>={}) =>
  new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8",...headers}});
export const err = (message:string,status=400) => json({error:message},status);
export const parseBody = async (req:Request) => {
  try { return await req.json(); } catch { throw new Error("Request body must be valid JSON."); }
};
export const now = () => new Date().toISOString();
