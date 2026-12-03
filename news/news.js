// Load scripts for news (Marked and DOMPurify)
const { marked } = await import('https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js');
await import('/dist/purify.min.js');

const DOMPurify = window.DOMPurify;

// Fetch config
const fetchNewsJSON = async function () {
    try {
        const response = await fetch("/news/news.json");

        if (!response.ok) {
            console.error(`Could not fetch news data: ${response.status}`);
            return;
        }

        const newsJson = await response.json();

        return newsJson;
    } catch (e) {
        console.error(e);
    }
};

const newsJson = await fetchNewsJSON();

const template = document.getElementById('news-template').content.cloneNode(true);

const page = document.querySelector(".page");

const fetchNewsArticle = async function (path) {
    try {
        const response = await fetch(path);

        if (!response.ok) {
            console.error(`Failed to fetch article: ${response.status}`);
            return;
        }

        const pageText = await response.text();

        const markedHTML = marked.parse(pageText);

        const purifiedHTML = DOMPurify.sanitize(markedHTML);

        return purifiedHTML;
    }
    catch (e) {
        console.error(e);
    }
};

const handleItemClick = async function (news_item) {
    document.querySelector(".banner button").classList.remove("hidden");

    let pageHTML = `Uh oh! No such article could be found...`;

    if (news_item.article_path) {
        const articleHTML = await fetchNewsArticle(news_item.article_path);

        if (articleHTML) pageHTML = articleHTML;
    }

    page.innerHTML = pageHTML;
};

const createNewsCard = function (news_item) {
    const cardClone = template.querySelector(".news-card").cloneNode(true);

    // image
    if (!news_item.img) 
    {
        cardClone.querySelector("img").remove();
    }
    else 
    {
        cardClone.querySelector("img").src = news_item.img;
    }

    // card content
    if (news_item.title) {
        cardClone.querySelector(".title").textContent = news_item.title;
    }

    let subtitle = '';

    if (news_item.description) {
       subtitle = '| ' + news_item.description;
    }

    if (news_item.date) {
        subtitle = `${news_item.date} ${subtitle}`;
    }

    if (subtitle) {
        cardClone.querySelector(".subtitle").textContent = subtitle;
    }

    cardClone.addEventListener('click', e => handleItemClick(news_item));

    return cardClone;
};

const createNewsGrid = function (news_items) {
    const newsGrid = template.querySelector(".grid").cloneNode(true);

    news_items.forEach( news_item => {
        const el = createNewsCard(news_item);
        newsGrid.append(el);
    });

    return newsGrid;
};

!function() {

    const backButton = document.querySelector(".banner button");
    backButton.addEventListener('click', (e) => {
        page.replaceChildren(createNewsGrid(newsJson));
        backButton.classList.add("hidden");
    });

}();

page.replaceChildren(createNewsGrid(newsJson));
