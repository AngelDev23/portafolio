import { getDownloadIDS } from "../api/admin";

const generateSiteMap = (downloadIDS) => {
  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
     <url>
       <loc>https://alstfast.net</loc>
     </url>
     <url>
       <loc>https://alstfast.net/login</loc>
     </url>
     <url>
       <loc>https://alstfast.net/register</loc>
     </url>
     <url>
     <loc>https://alstfast.net/recoverpassword</loc>
   </url>
     ${downloadIDS
       .map((uuid) => {
         return `
       <url>
           <loc>https://altfast.net/${uuid}</loc>
       </url>
     `;
       })
       .join("")}
   </urlset>
 `;
};

const SiteMap = () => {};

export const getServerSideProps = async ({ res }) => {
  const data = await getDownloadIDS();
  const success = data.success;
  const error = data.error;
  if (success) {
    const { downloadIDS } = data;
    const sitemap = generateSiteMap(downloadIDS);
    res.setHeader("Content-Type", "text/xml");
    res.write(sitemap);
    res.end();
  }
  if (error) {
    res.statusCode = 500;
    res.end();
  }
  return {
    props: {},
  };
};

export default SiteMap;
