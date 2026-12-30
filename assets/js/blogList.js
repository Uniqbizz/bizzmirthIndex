(function () {
    var PER_PAGE = 9;
    var cards = document.querySelectorAll('.blog-grid .blog-card');
    var crumb = document.querySelector('.page-crumb');
    var pager = document.querySelector('.pagination');
    if (!cards.length || !crumb || !pager) return;

    var total = Math.ceil(cards.length / PER_PAGE);

    // cards after page 1 skip the scroll animation, so they are never left invisible
    for (var i = PER_PAGE; i < cards.length; i++) cards[i].classList.remove('reveal');

    function pageFromUrl() {
        var match = location.hash.match(/^#page-(\d+)$/);
        var page = match ? Number(match[1]) : 1;
        return Math.min(Math.max(page, 1), total);
    }

    function link(page, text, label) {
        return '<a href="#page-' + page + '"' + (label ? ' aria-label="' + label + '"' : '') + '>' + text + '</a>';
    }

    function render() {
        var page = pageFromUrl();

        // show only this page's cards
        cards.forEach(function (card, index) {
            card.hidden = Math.floor(index / PER_PAGE) !== page - 1;
        });

        // breadcrumb
        crumb.innerHTML = '<a href="index.html">Home</a>' + (page === 1
            ? '<span aria-current="page">Blog</span>'
            : '<span>' + link(1, 'Blog') + '</span><span aria-current="page">Page ' + page + '</span>');

        // pagination buttons
        var html = page > 1 ? link(page - 1, '‹', 'Previous page') : '';
        for (var n = 1; n <= total; n++) {
            html += n === page ? '<span class="current" aria-current="page">' + n + '</span>' : link(n, n);
        }
        if (page < total) html += link(page + 1, '›', 'Next page');
        pager.innerHTML = html;
    }

    window.addEventListener('hashchange', function () {
        render();
        document.querySelector('.post-wrap').scrollIntoView({ behavior: 'smooth' });
    });

    render();
})();
