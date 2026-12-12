const prisma = require('../config/prisma');

const toggleBookmark = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;

    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_hackathonId: { userId: req.user.id, hackathonId }
      }
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return res.json({
        success: true,
        bookmarked: false,
        message: 'Removed from bookmarks.'
      });
    }

    await prisma.bookmark.create({
      data: {
        userId: req.user.id,
        hackathonId
      }
    });

    return res.json({
      success: true,
      bookmarked: true,
      message: 'Saved to bookmarks.'
    });
  } catch (error) {
    next(error);
  }
};

const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.id },
      select: { hackathonId: true }
    });

    return res.json({
      success: true,
      bookmarkedIds: bookmarks.map((b) => b.hackathonId)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  toggleBookmark,
  getBookmarks
};
