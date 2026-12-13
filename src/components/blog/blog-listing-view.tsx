'use client';

import React, { useState } from 'react';
import { BlogCard } from '@/components/blog/blog-card';
import { Pagination } from '@/components/ui/pagination';
import { BlogPost } from '@/content/blog';

export interface BlogListingViewProps {
  posts: BlogPost[];
}

export const BlogListingView: React.FC<BlogListingViewProps> = ({ posts }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(posts.length / pageSize));

  const startIndex = (currentPage - 1) * pageSize;
  const currentPosts = posts.slice(startIndex, startIndex + pageSize);

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {currentPosts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>

      <div className="mt-14 flex justify-center">
        <Pagination
          currentPage={currentPage}
          totalPages={Math.max(totalPages, 3)}
          onPageChange={setCurrentPage}
          variant="with-next-label"
        />
      </div>
    </>
  );
};
