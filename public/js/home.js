// js file has two tasks : Switch categories without reloading the page and keep "add to cart" and "heart" button working 

const cartCount = document.querySelector('.cart-count');
const grid = document.getElementById('product-grid'); // handle the clicks on the product
const strip = document.getElementById('category-strip'); // handle the clicks on the category

grid.addEventListener('click', (e) => {
    const cartBtn = e.target.closest('.add-to-cart');
    if (cartBtn) return addToCart(cartBtn);

    const heartBtn = e.target.closest('.wishlist-btn');
    if (heartBtn) return toggleWishlist(heartBtn);
});

async function addToCart(button){
    button.forEach(btn => {
        btn.addEventListener('click', async () => {
            const listingID = btn.dataset.listingId;
            const card = btn.closest('.product-card');
            const productName = card ? card.querySelector('h3').textContent.trim() : 'Item';
            btn.disabled = true;
            try{
                const res = await fetch('/user/cart/add', {
                    method : 'PATCH',
                    headers : {'Content-Type' : 'application/json'},
                    body : JSON.stringify({listingID})
                });
    
                if(res.status === 401){
                    setTimeout(() => {
                        window.location.href = '/amazon-clone/login';
                        return;
                    }, 1500);
                }
                const data = await res.json();
                if(!res.ok){
                    showToast(data.error || 'Could not add to cart', 'error', 2200);
                    return;
                }
    
                cartCount.textContent = data.cartCount;
    
                // restart the bump animation
                cartCount.classList.remove('bump');
                void cartCount.offsetWidth;
                cartCount.classList.add('bump');
    
                showToast(productName + ' added to cart');
            }catch(err){
                console.log(err);
                showToast('Something went wrong', 'error', 2200);
            }finally{
                btn.disabled = false;
            }
        })
    });    
}

async function toggleWishlist(button){
    button.forEach(btn =>{
        btn.addEventListener('click' , async() =>{
            btn.disabled = true;
            const listingId = btn.dataset.listingId;
            const productId = btn.dataset.productId;
            const card = btn.closest('.product-card'); // these two lines are there to fetch the name of the product 
            const productName = card ? card.querySelector('h3').textContent.trim() : 'Item';
            const isActive = btn.classList.contains('active');
            const url = isActive ? '/user/wishlist/remove' : '/user/wishlist/add';
    
            try{
                const res = await fetch(url , {
                    method : 'PATCH', 
                    headers : {'Content-Type' : 'application/json'},
                    body : JSON.stringify({listingId})
                });
    
                if(res.status === 401){
                    setTimeout(() => {
                        window.location.href = '/amazon-clone/login';
                    }, 1500);
                    return;
                }
    
                const data = await res.json();
                if(!res.ok){
                    showToast(data.error || 'Could not add to wishlist' , 'error', 2000);
                    return;
                }
                document.querySelectorAll(`.wishlist-btn[data-product-id="${productId}"]`)
                .forEach(b => b.classList.toggle('active', data.wishlisted));
                btn.classList.remove('bump');
                void btn.offsetWidth;
                btn.classList.add('bump');
                showToast(productName + (data.wishlisted ? ' added to wishlist' : ' removed from wishlist'));
            }catch(err){
                console.log(err);
                showToast('Something went wrong', 'error', 2000);
            }finally{
                btn.disabled = false;
            }
        })
    })
}

// push state only changes the url , showCategory is the actual function that updates the products on the homePage 
async function showCategory(url){
    grid.classList.add('loading'); // this line is for pure visual , on a normal reload you have spinning wheel that indicates that loading is happening but here since we dont load the page again so we add this and address it in CSS so it looks like products are loading 
    try{
        const res = await fetch(url); // in this line controller is called silently
        if(!res.ok) throw new Error('Could not load category');
        const page = new DOMParser().parseFromString(await res.text(), 'text/html'); // res gives a full string of html so things like document.getElementById does not work so you use DOMParser

        // copy just these three parts from the new page into the current one
        for (const id of ['hero', 'category-strip', 'product-grid']) {
            document.getElementById(id).innerHTML = page.getElementById(id).innerHTML;
        }
    }catch(err){
        console.log(err);
        location.href = url; // if anything fails, fall back to a normal page load
    }finally{
        grid.classList.remove('loading'); // here see after the products have arrived we remove this class
    }
}
// now we add event listener to full strip . First we fetch the link of the category . You will see in the ejs file that all the categories have [data-category] but things like Today's Deal and Sell On Node does not have so they work normally . Now once you got the link of category you write       e.preventDefault() to prevent the reload 
strip.addEventListener('click', async (e) => {
    const link = e.target.closest('a[data-category]');
    if (!link) return;                       // Deals / Sell links behave normally
    if (e.metaKey || e.ctrlKey) return;      // let Cmd/Ctrl-click open a new tab
    e.preventDefault();
    if (link.href === location.href) return; // already on this category
    history.pushState({}, '', link.href);    // this line is used to update the URL without reloading . Lets understand the things present {} is the "state" or extra data we dont need this so we wrote empty bracket . Now is title as second argument , browsers ignore it so we write '' and third is the url . When you fetch something like e.target.closest(...) it fetches literal html element from browser "a" means that you have to look for <a/> tag element and href is present inside it see the html.
    await showCategory(link.href);
});

// back / forward buttons
window.addEventListener('popstate', () => showCategory(location.href));

window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
});

window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
});
