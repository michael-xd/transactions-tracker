import React, { type FC } from 'react';
import cx from 'classnames';

import Button from 'components/core/Button/Button';
import type { PaginationInfo } from 'store/types';

import styles from './Pagination.module.scss';

type PaginationProps = {
  paginationInfo: PaginationInfo;
  onPageChange: (page: number) => void;
  className?: string;
};

const Pagination: FC<PaginationProps> = ({
  paginationInfo,
  onPageChange,
  className,
}) => {
  const { currentPage, totalPages, totalItems } = paginationInfo;

  if (totalPages <= 1) {
    return null;
  }

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  return (
    <div className={cx(styles.root, className)}>
      <Button
        label="Previous"
        onClick={handlePrevious}
        isDisabled={currentPage === 1}
        padding="small"
        width="auto"
        variant="secondary"
      />

      <span className={styles.info}>
        Page {currentPage} of {totalPages} ({totalItems} total)
      </span>

      <Button
        label="Next"
        onClick={handleNext}
        isDisabled={currentPage === totalPages}
        padding="small"
        width="auto"
        variant="secondary"
      />
    </div>
  );
};

export default Pagination;
