module.exports = function(eleventyConfig) {

  eleventyConfig.addFilter("shareCard", slug => {
    const path = "/assets/cards/" + slug + ".jpg";
    return require("node:fs").existsSync("src" + path) ? path : "";
  });

  // Copy static files directly into the built site
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });


  // All articles
  eleventyConfig.addCollection("articles", (collectionApi) => {
    return collectionApi.getFilteredByGlob("src/content/articles/*.md");
  });


  // Featured articles
  eleventyConfig.addCollection("featured", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/content/articles/*.md")
      .filter((item) => item.data.featured);
  });


  // Sort any collection newest → oldest
  eleventyConfig.addFilter("sortByPublishedDate", function(items) {
    return [...items].sort((a, b) => {
      const dateA = new Date(a.data.date || a.date);
      const dateB = new Date(b.data.date || b.date);

      return dateB - dateA;
    });
  });


  // Shelf issues have a month and year, independent of file timestamps.
  eleventyConfig.addFilter("newestIssues", (issues) => {
    const issueDate = ({ data }) => Date.parse(data.month + " 1, " + data.year + " UTC");
    return [...issues].sort((a, b) => issueDate(b) - issueDate(a));
  });

  eleventyConfig.addFilter("ordinal", n => {
    const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1:"st",2:"nd",3:"rd"}[n % 10] || "th");
    return n + suffix;
  });
  eleventyConfig.addFilter("shelfSpread", picks => {
    const order = ["Music", "Album", "Book", "Place", "Film"];
    return [...picks].sort((a,b) => order.indexOf(a.category) - order.indexOf(b.category));
  });

  const shelfMarkdown = require("markdown-it")();
  eleventyConfig.addFilter("shelfText", text => shelfMarkdown.render(text || ""));

  // Limit arrays
  eleventyConfig.addFilter("limit", (arr, n) => {
    return Array.isArray(arr) ? arr.slice(0, n) : [];
  });


  // Format dates as "August 10, 2026"
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(dateObj);
  });

  
  return {
    dir: {
      input: "src",
      output: "docs",
      includes: "_includes",
      data: "_data"
    },

    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "html"]
  };

};