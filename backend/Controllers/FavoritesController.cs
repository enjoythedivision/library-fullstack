using LibraryApi.Data;
using LibraryApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class FavoritesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly UserManager<IdentityUser> _userManager;

    public FavoritesController(
        AppDbContext context,
        UserManager<IdentityUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Book>>> GetFavoriteBooks()
    {
        var currentUser = await _userManager.GetUserAsync(User);
        if (currentUser is null)
        {
            return Unauthorized();
        }

        var favoriteBooks = await _context.Favorites
            .Where(favorite => favorite.UserId == currentUser.Id)
            .Select(favorite => favorite.Book)
            .OrderBy(book => book.Title)
            .ToListAsync();

        return favoriteBooks;
    }

    [HttpPost("{bookId}")]
    public async Task<IActionResult> AddFavorite(int bookId)
    {
        var currentUser = await _userManager.GetUserAsync(User);
        if (currentUser is null)
        {
            return Unauthorized();
        }

        var bookExists = await _context.Books
            .AnyAsync(book => book.Id == bookId);

        if (!bookExists)
        {
            return NotFound();
        }

        var alreadyFavorite = await _context.Favorites
            .AnyAsync(favorite =>
                favorite.UserId == currentUser.Id &&
                favorite.BookId == bookId);

        if (alreadyFavorite)
        {
            return Conflict("Book is already in your favorites.");
        }

        _context.Favorites.Add(new Favorite
        {
            BookId = bookId,
            UserId = currentUser.Id
        });

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{bookId}")]
    public async Task<IActionResult> Unfavorite(int bookId)
    {
        var currentUser = await _userManager.GetUserAsync(User);

        if (currentUser is null) return Unauthorized();

        var favorite = await _context.Favorites
            .FirstOrDefaultAsync(favorite =>
                favorite.UserId == currentUser.Id &&
                favorite.BookId == bookId);

        if (favorite is null)
        {
            return NotFound("This book is not in your favorites list.");
        }

        _context.Favorites.Remove(favorite);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("count")]
    public async Task<IActionResult> Count()
    {
        var currentUser = await _userManager.GetUserAsync(User);
        if (currentUser is null) return Unauthorized();

        var count = await _context.Favorites
            .CountAsync(favorite => favorite.UserId == currentUser.Id);

        return Ok(new { count });
    }
}
