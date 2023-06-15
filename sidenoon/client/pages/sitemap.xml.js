import { getMediaIDS } from "../api/admin";

const generateSiteMap = (mediaIDS) => {
  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
     <url>
       <loc>https://sidenoon.com</loc>
     </url>
     <url>
       <loc>https://sidenoon.com/movies</loc>
     </url>
     <url>
       <loc>https://sidenoon.com/series</loc>
     </url>
     <url>
       <loc>https://sidenoon.com/explore</loc>
     </url>
     ${mediaIDS
       .map((id) => {
         return `
       <url>
           <loc>https://sidenoon.com/watch?id=${id}</loc>
       </url>
     `;
       })
       .join("")}
   </urlset>
 `;
};

const SiteMap = () => {};

export const getServerSideProps = async ({ res }) => {
  const data = await getMediaIDS();
  const success = data.success;
  const error = data.error;
  if (success) {
    const { mediaIDS } = data;
    const sitemap = generateSiteMap(mediaIDS);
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
