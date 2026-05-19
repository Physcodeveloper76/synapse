package com.synapse.groups;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GroupRepository extends JpaRepository<GroupEntity, UUID> {

    @Query("SELECT gm.group FROM GroupMemberEntity gm WHERE gm.user.id = :userId")
    List<GroupEntity> findGroupsByUserId(@Param("userId") UUID userId);
}
