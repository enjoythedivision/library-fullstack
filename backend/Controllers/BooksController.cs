using LibraryApi.Data;
using LibraryApi.Hubs;
using LibraryApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

[Route("api/[controller]")]
[ApiController]
public class BooksController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly UserManager<IdentityUser> _userManager;
    private readonly IHubContext<NotificationsHub> _hubContext;

    public BooksController(
        AppDbContext context,
        UserManager<IdentityUser> userManager,
        IHubContext<NotificationsHub> hubContext)
    {
        _context = context;
        _userManager = userManager;
        _hubContext = hubContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Book>>> GetBooks()
    {
        var currentUserId = _userManager.GetUserId(User);
        var books = await _context.Books.ToListAsync();

        foreach (var book in books)
        {
            book.IsBorrowedByMe = currentUserId != null &&
                book.BorrowedByUserId == currentUserId;
        }

        return books;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Book>> GetBookById(int id)
    {
        var currentUserId = _userManager.GetUserId(User);
        var book = await _context.Books.FindAsync(id);

        if (book == null)
        {
            return NotFound();
        }

        book.IsBorrowedByMe = currentUserId != null &&
            book.BorrowedByUserId == currentUserId;

        return book;
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateBook(int id, Book book)
    {
        if (id != book.Id)
        {
            return BadRequest();
        }

        var existingBook = await _context.Books.FindAsync(id);
        if (existingBook == null)
        {
            return NotFound();
        }

        existingBook.Title = book.Title;
        existingBook.Author = book.Author;
        existingBook.Description = book.Description;
        existingBook.ImageUrl = book.ImageUrl;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<Book>> CreateBook(Book book)
    {
        _context.Books.Add(book);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetBookById),
            new { id = book.Id },
            book);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteBook(int id)
    {
        var book = await _context.Books.FindAsync(id);
        if (book == null)
        {
            return NotFound();
        }

        _context.Books.Remove(book);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize]
    [HttpPost("{id}/borrow")]
    public async Task<IActionResult> BorrowBook(int id)
    {
        var currentUser = await _userManager.GetUserAsync(User);
        if (currentUser == null)
        {
            return Unauthorized();
        }

        var updatedRows = await _context.Books
            .Where(book => book.Id == id && book.BorrowedByUserId == null)
            .ExecuteUpdateAsync(update => update
                .SetProperty(book => book.BorrowedByUserId, currentUser.Id));

        if (updatedRows == 0)
        {
            var bookExists = await _context.Books
                .AnyAsync(book => book.Id == id);

            if (!bookExists)
            {
                return NotFound();
            }

            return Conflict("Book is already borrowed.");
        }

        return NoContent();
    }

    [Authorize]
    [HttpPost("{id}/return")]
    public async Task<IActionResult> ReturnBook(int id)
    {
        var book = await _context.Books.FindAsync(id);

        if (book == null)
        {
            return NotFound();
        }

        var currentUser = await _userManager.GetUserAsync(User);

        if (currentUser == null)
        {
            return Unauthorized();
        }

        if (book.BorrowedByUserId != currentUser.Id)
        {
            return Forbid();
        }

        book.BorrowedByUserId = null;

        await _context.SaveChangesAsync();

        var userIdsToNotify = await _context.Favorites
            .Where(favorite => favorite.BookId == book.Id)
            .Select(favorite => favorite.UserId)
            .ToListAsync();

        await _hubContext.Clients
            .Users(userIdsToNotify)
            .SendAsync("BookAvailable", new
            {
                bookId = book.Id,
                title = book.Title
            });

        return NoContent();
    }
}